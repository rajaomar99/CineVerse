import React from 'react';
import './Contact.css';

const Contact = () => (
  <div className="contact-container">
    <h1>Contact Us</h1>
    <p className="intro">
      We would love to hear from you! Whether you have questions, feedback, or need assistance.
    </p>

    <div className="contact-section">
      <h2>📍 Location</h2>
      <p>CineVerse Cinemas, Plot #123, Main Boulevard, Gulberg, Lahore, Pakistan</p>
    </div>

    <div className="contact-section">
      <h2>📞 Call Us</h2>
      <p><strong>Booking:</strong> +92 310 4134562</p>
      <p><strong>Support:</strong> +92 320 4646656</p>
    </div>

    <div className="contact-section">
      <h2>📧 Email</h2>
      <p><strong>General:</strong> info@cineverse.pk</p>
      <p><strong>Support:</strong> support@cineverse.pk</p>
    </div>

    <div className="contact-section">
      <h2>🕒 Timings</h2>
      <p><strong>Mon–Fri:</strong> 10:00 AM – 3:00 AM</p>
      <p><strong>Sat–Sun:</strong> 9:00 AM – 4:00 AM</p>
    </div>

    <div className="contact-section">
      <h2>🌐 Social Media</h2>
      <p><a href="#facebook">Facebook</a> · <a href="#instagram">Instagram</a> · <a href="#twitter">Twitter</a></p>
    </div>
  </div>
);

export default Contact;
