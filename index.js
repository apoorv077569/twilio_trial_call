import express from "express";
import bodyParser from "body-parser";
import twilio from "twilio";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use(express.static("public"));

const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

// Endpoint to trigger call
app.post("/call", async (req, res) => {
  try {
    const call = await client.calls.create({
      url: `${process.env.BASE_URL}/voice`,
      to: process.env.FIRST_NUMBER,
      from: process.env.TWILIO_PHONE_NUMBER
    });
    res.json({ message: "Call initiated", sid: call.sid });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
});

// TwiML webhook for bridging call
app.post("/voice", (req, res) => {
  try {
    console.log("📞 /voice endpoint hit at", new Date().toISOString());
    console.log("Request Body:", req.body);

    const twiml = new twilio.twiml.VoiceResponse();

    twiml.say("Connecting your call now");

    console.log("📢 Dialing second number:", process.env.SECOND_NUMBER);

    twiml.dial({
      callerId: process.env.TWILIO_PHONE_NUMBER
    }, process.env.SECOND_NUMBER);

    const twimlString = twiml.toString();
    console.log("📝 Generated TwiML:", twimlString);

    res.type("text/xml");
    res.send(twimlString);

  } catch (error) {
    console.error("❌ Error in /voice endpoint:", error);
    res.status(500).send("Internal Server Error");
  }
});


app.listen(process.env.PORT, () =>
  console.log(`Server running on http://localhost:${process.env.PORT}`)
);
