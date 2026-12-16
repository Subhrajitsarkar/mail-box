import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const dataDirectory = path.join(process.cwd(), "data");
const mailsFile = path.join(dataDirectory, "mails.json");

fs.mkdirSync(dataDirectory, { recursive: true });

const loadMails = () => {
    try {
        return new Map(Object.entries(JSON.parse(fs.readFileSync(mailsFile, "utf8"))));
    } catch {
        return new Map();
    }
};

const mails = loadMails(); // { mailId: mail object }
const userMails = new Map(); // { email: { inbox: [mailIds], sentbox: [mailIds] } }

for (const mail of mails.values()) {
    if (!userMails.has(mail.to)) userMails.set(mail.to, { inbox: [], sentbox: [] });
    if (!userMails.has(mail.from)) userMails.set(mail.from, { inbox: [], sentbox: [] });
    userMails.get(mail.to).inbox.push(mail.id);
    userMails.get(mail.from).sentbox.push(mail.id);
}

const saveMails = () => {
    fs.writeFileSync(mailsFile, JSON.stringify(Object.fromEntries(mails), null, 2));
};

export const sendMail = ({ from, to, subject, body }) => {
    const normalizedFrom = from.trim().toLowerCase();
    const normalizedTo = to.trim().toLowerCase();
    const mailId = crypto.randomUUID();
    const timestamp = new Date().toISOString();

    const mail = {
        id: mailId,
        from: normalizedFrom,
        to: normalizedTo,
        subject,
        body,
        timestamp,
        isRead: false
    };

    // Store mail
    mails.set(mailId, mail);
    saveMails();

    // Store mail references for both sender and recipient
    if (!userMails.has(normalizedTo)) {
        userMails.set(normalizedTo, { inbox: [], sentbox: [] });
    }
    userMails.get(normalizedTo).inbox.push(mailId);

    if (!userMails.has(normalizedFrom)) {
        userMails.set(normalizedFrom, { inbox: [], sentbox: [] });
    }
    userMails.get(normalizedFrom).sentbox.push(mailId);

    return mail;
};

export const getInboxMails = (email) => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!userMails.has(normalizedEmail)) {
        return [];
    }

    const mailIds = userMails.get(normalizedEmail).inbox;
    return mailIds.map((id) => mails.get(id)).filter((mail) => mail);
};

export const getSentboxMails = (email) => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!userMails.has(normalizedEmail)) {
        return [];
    }

    const mailIds = userMails.get(normalizedEmail).sentbox;
    return mailIds.map((id) => mails.get(id)).filter((mail) => mail);
};

export const getMailById = (mailId) => {
    return mails.get(mailId) || null;
};

export const markAsRead = (mailId) => {
    const mail = mails.get(mailId);
    if (mail) {
        mail.isRead = true;
        saveMails();
        return mail;
    }
    return null;
};

export const deleteMail = (mailId, email) => {
    const mail = mails.get(mailId);
    if (!mail) return false;

    if (mail.to === email) {
        const userMail = userMails.get(email);
        userMail.inbox = userMail.inbox.filter((id) => id !== mailId);
    } else if (mail.from === email) {
        const userMail = userMails.get(email);
        userMail.sentbox = userMail.sentbox.filter((id) => id !== mailId);
    }

    mails.delete(mailId);
    saveMails();
    return true;
};
