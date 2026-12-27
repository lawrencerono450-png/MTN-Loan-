export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    return res.status(500).json({ error: "Telegram not configured" });
  }

  const { fullName, phone, amount, purpose, consent } = req.body || {};

  if (!fullName || !phone || !amount || !consent) {
    return res.status(400).json({ error: "Missing required fields." });
  }
  if (Number(amount) < 50 || Number(amount) > 50000) {
    return res.status(400).json({ error: "Amount must be between 50 and 50000 GHS." });
  }

  const reference = "APP-" + Date.now().toString(36).toUpperCase();

  const text =
    `<b>New application</b>\n` +
    `Reference: <code>${reference}</code>\n` +
    `Name: ${fullName}\n` +
    `Phone: ${phone}\n` +
    `Amount: GHS ${amount}\n` +
    `Purpose: ${purpose || "Not supplied"}`;

  try {
    const tg = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML" })
    });
    const tgOut = await tg.json();
    if (!tgOut.ok) throw new Error(tgOut.description || "Telegram error");

    return res.status(200).json({
      message: "Application submitted successfully.",
      reference
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
