/**
 * IMAP email listener for incoming order emails.
 * Monitors an inbox and triggers the order agent for new messages.
 * @module services/email-listener
 */
import { createLogger } from "@email-order-intake/logger";
import { ImapFlow } from "imapflow";
import { simpleParser, type AddressObject } from "mailparser";
import { runOrderAgent } from "../agent";
import { env } from "../env";
import { piiRedact } from "../utils/pii";

const logger = createLogger("email");

/**
 * Extracts the first email address from a mailparser AddressObject.
 * Handles both single objects and arrays of address objects.
 * @param addr - AddressObject or array of AddressObjects from mailparser
 * @returns The first email address found, or undefined
 */
export function getFirstAddress(addr: AddressObject | AddressObject[] | undefined): string | undefined {
  if (!addr) return undefined;
  const obj = Array.isArray(addr) ? addr[0] : addr;
  return obj?.value[0]?.address;
}

/** IMAP client configured for the email server */
const client = new ImapFlow({
  host: env.EMAIL_HOST || "imap.gmail.com",
  port: 993,
  secure: true,
  auth: {
    user: env.EMAIL_USER,
    pass: env.EMAIL_PASS,
  },
  logger: false, // Set to true for debugging the IMAP connection
});

/**
 * Starts the IMAP listener that monitors for new emails.
 * Connects to the mail server, selects INBOX, and enters IDLE mode.
 * Automatically processes new emails and passes them to the order agent.
 * @throws Reconnects automatically on connection errors
 */
export async function startEmailListener() {
  try {
    await client.connect();

    // Select the Inbox to be able to listen for 'exists' events
    // We use a lock to prevent other actions from disturbing the inbox
    await client.getMailboxLock("INBOX");

    logger.info("Email listener active: Waiting for orders...");

    // 'exists' event fires for every new mail
    client.on("exists", async (data) => {
      logger.info({ count: data.count }, "New mail detected");

      try {
        // Fetch the latest mail (highest sequence number) with flags
        const message = await client.fetchOne(data.count.toString(), {
          source: true,
          envelope: true,
          flags: true,
          uid: true,
        });

        if (message && message.source) {
          // Check if email is unseen (does not have \Seen flag)
          const isUnseen = !message.flags?.has("\\Seen");

          if (!isUnseen) {
            logger.debug("Skipping already seen email");
            return;
          }

          // Parse the raw email source into a readable object
          const parsed = await simpleParser(message.source);

          const emailContent = {
            subject: parsed.subject,
            text: parsed.text, // The plain text of the email
            from: getFirstAddress(parsed.from),
            to: getFirstAddress(parsed.to),
            date: parsed.date,
          };

          // Only process emails addressed to our EMAIL_ID
          if (emailContent.to !== env.EMAIL_ID) {
            logger.debug({ to: emailContent.to, expected: env.EMAIL_ID }, "Skipping email not addressed to us");
            return;
          }

          logger.info({ from: piiRedact(emailContent.from || "") }, "Analyzing mail");
          logger.debug(
            {
              subject: emailContent.subject,
              from: piiRedact(emailContent.from || ""),
              to: piiRedact(emailContent.to || ""),
              text: piiRedact(emailContent.text || ""),
            },
            "Email content",
          );

          // We send the text to the AI Agent
          await runOrderAgent({ emailText: emailContent.text || "", customerEmail: emailContent.from || "unknown" });

          // Mark the email as seen after successful processing
          await client.messageFlagsAdd({ uid: message.uid }, ["\\Seen"]);
          logger.debug("Email marked as seen");

          logger.info("Agent finished processing mail");
        }
      } catch (err) {
        logger.error({ err }, "Error fetching/parsing mail");
      }
    });

    // Start IDLE mode: this keeps the connection open without polling the server
    // Gmail may disconnect after ~20 min, imapflow usually recovers from this
    await client.idle();
  } catch (err) {
    logger.error({ err }, "IMAP Connection Error");
    // Optional: restart the listener after a few seconds
    setTimeout(startEmailListener, 10000);
  }
}

/**
 * Stops the email listener and disconnects from the IMAP server.
 */
export async function stopEmailListener() {
  await client.logout();
  logger.info("Email listener stopped");
}
