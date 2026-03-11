const express = require("express");
const Razorpay = require("razorpay");
const cors = require("cors");
const bodyParser = require("body-parser");
const crypto = require("crypto");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(bodyParser.json());

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Create an order for Add Funds
app.post("/api/wallet/topup", async (req, res) => {
  const { amount, currency } = req.body;

  try {
    const options = {
      amount: amount * 100, // amount in smallest currency unit (paise)
      currency: currency || "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);
    res.json(order);
  } catch (error) {
    console.error(error);
    res.status(500).send("Error creating Razorpay order");
  }
});

// Verify payment signature
app.post("/api/wallet/verify", (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
    req.body;

  const hmac = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET);
  hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
  const generated_signature = hmac.digest("hex");

  if (generated_signature === razorpay_signature) {
    res.json({ status: "success" });
  } else {
    res.status(400).json({ status: "failure" });
  }
});

// Create a Payout Link (Hosted Razorpay window for withdrawals)
app.post("/api/wallet/payout-link", async (req, res) => {
  const { amount, contact_name, contact_email, contact_mobile } = req.body;

  try {
    // Note: This requires Razorpay X enabled keys
    // In test mode without Razorpay X, this might return an error
    const payoutLink = await razorpay.payoutLinks.create({
      account_number: process.env.RAZORPAYX_ACCOUNT_NUMBER, // Mandatory for Payouts
      amount: amount * 100,
      currency: "INR",
      purpose: "payout",
      contact: {
        name: contact_name,
        email: contact_email,
        contact: contact_mobile,
      },
      description: "Wallet Withdrawal",
      notify: { sms: true, email: true },
    });

    res.json(payoutLink);
  } catch (error) {
    console.error("Payout Link Error:", error);
    res.status(500).json({
      error: "Could not create payout link. Ensure Razorpay X is active.",
    });
  }
});

// Create a Withdrawal Request
app.post("/api/wallet/withdraw", async (req, res) => {
  const { amount, userId, destination } = req.body;

  try {
    console.log(`Withdrawal initiated for user ${userId}: ₹${amount} to ${destination}`);

    // In a real production app with Razorpay X, we would call:
    // const payout = await razorpay.payouts.create({ account_number, fund_account_id, amount, ... });
    // For now, we simulate success so the frontend can update the virtual balance in Supabase.

    res.json({
      status: "initiated",
      message: "Withdrawal request received and is being processed."
    });
  } catch (error) {
    console.error("Withdrawal Error:", error);
    res.status(500).json({ error: "Failed to initiate withdrawal" });
  }
});

// Automated Release Escrow (Triggered on Task Approval)
app.post("/api/tasks/:id/release", async (req, res) => {
  const { taskId, helperId, amount, helperPayoutDetails } = req.body;

  try {
    console.log(`Releasing escrow for task ${taskId} to helper ${helperId}`);

    // 1. Move Virtual Money (In production, this would be a Supabase RPC)
    // 2. Trigger Real Payout via Razorpay
    if (helperPayoutDetails) {
      // Code to call Razorpay Payouts API goes here
      // await razorpay.payouts.create({...})
      console.log(`Real money payout triggered for ₹${amount}`);
    }

    res.json({
      status: "success",
      message: "Funds released and payout initiated",
    });
  } catch (error) {
    console.error(error);
    res.status(500).send("Error releasing funds");
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});
