const ContactMessage = require('../models/ContactMessage');

const submitContact = async (req, res) => {
  try {
    const { name, email, subject, message, phone } = req.body;

    const contact = await ContactMessage.create({
      name,
      email,
      subject,
      message,
      phone,
    });

    res.status(201).json({ success: true, data: contact, message: 'Thank you for contacting KineticAge!' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { submitContact };
