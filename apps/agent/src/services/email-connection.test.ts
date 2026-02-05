/**
 * Manual test script for IMAP email connection.
 * Fetches and displays the most recent unread email for debugging.
 * Run with: pnpm --filter agent run test:email
 * @module services/email-connection.test
 */
import { ImapFlow } from "imapflow";
import { simpleParser } from "mailparser";
import { getFirstAddress } from "./email-listener";
import { env } from "../env";

/** Test IMAP client configured for the email server */
const client = new ImapFlow({
  host: env.EMAIL_HOST || "imap.gmail.com",
  port: 993,
  secure: true,
  auth: {
    user: env.EMAIL_USER,
    pass: env.EMAIL_PASS,
  },
  logger: false,
});

/**
 * Tests the IMAP connection by fetching the most recent unread email.
 * Connects to the server, searches for unread messages, and displays content.
 */
async function main() {
  // Wait until client connects and authorizes
  await client.connect();
  console.log("Connected to IMAP server");

  let lock = await client.getMailboxLock("INBOX");

  try {
    // Search for all unread (UNSEEN) messages
    const unreadMessages = await client.search({ seen: false });

    if (!unreadMessages || unreadMessages.length === 0) {
      console.log("No unread messages");
      return;
    }

    // Get the last unread message (highest UID = most recent)
    const lastUnreadUid = unreadMessages.at(-1)!;

    // Fetch that message with full content
    const message = await client.fetchOne(lastUnreadUid, {
      envelope: true,
      source: true, // Include raw email source for parsing
    });

    if (message) {
      console.log("\n");
      console.log("================================================");
      console.log("\n");
      console.log("message:", message);

      // Parse full email content if needed
      if (message.source) {
        const parsed = await simpleParser(message.source);
        console.log("\n");
        console.log("================================================");
        console.log("\n");
        console.log("subject:", parsed.subject);
        console.log("from:", getFirstAddress(parsed.from));
        console.log("to:", getFirstAddress(parsed.to));
        console.log("date:", parsed.date);
        console.log("Body:", parsed.text);
      }
    }
  } finally {
    lock.release();
  }

  await client.logout();
  console.log("Disconnected from IMAP server");
}

main().catch((err) => {
  console.error("Connection error:", err);
});
