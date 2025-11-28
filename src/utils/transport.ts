import { ServerClient } from "postmark";
import { logger, level } from "../config/logger";

const client = new ServerClient(process.env.SMTP_USER || "");

export function transporter(
  from: string,
  to: string,
  subject: string,
  text: string,
  html: string
) {
  const message = {
    From: from,
    To: to,
    Subject: subject,
    TextBody: text,
    HtmlBody: html,
  };

  return client
    .sendEmail(message)
    .then((response) => {
      console.log("Email sent\n", response);
      return response;
    })
    .catch((error) => {
      console.error("Postmark error:", error);
      logger.log(level.error, error);
      throw error;
    });
}

transporter('ifiokabasi.udo@stu.cu.edu.ng', 'ifiokabasi.udo@stu.cu.edu.ng', 'Welcome to NFC Payment', 'Text content of the email', '<strong>HTML content of the email</strong>');

export default transporter;


// import nodemailer from "nodemailer";
// import Mail from "nodemailer/lib/mailer";
// import { logger, level } from "../config/logger";
// import { constants as EMAIL_CONST } from "../constant/nodemailer";
// import postmark from "postmark";

// // const USER = EMAIL_CONST.USER;
// // const PASS = EMAIL_CONST.PASS;

// // const transporter: Mail = nodemailer.createTransport({
// //   // service: "Postmark",
// //   // //secure: false,
// //   // auth: {
// //   //   user: USER,
// //   //   pass: PASS,
// //   // },
// //   host: process.env.SMTP_HOST,
// //   port: Number(process.env.SMTP_PORT),
// //   auth: {
// //     user: process.env.SMTP_USER,
// //     pass: process.env.SMTP_PASS || "",
// //   },
// // });
// const client = new postmark.ServerClient(process.env.SMTP_USER || "");

// // const message = {
// //   From: 'ifiokabasi.udo@stu.cu.edu.ng',
// //   To: 'ifiokfromoakweb@gmail.com',
// //   Subject: 'Welcome to NFC Payment',
// //   TextBody: 'Text content of the email',
// //   HtmlBody: '<strong>HTML content of the email</strong>',
// // };

// function transporter(from: string, to: string, subject: string, text: string, html: string) {
//   const message = {
//   From: from,
//   To: to,
//   Subject: subject,
//   TextBody: text,
//   HtmlBody: html,
// };
  
//   client
//   .sendEmail(message)
//   .then((response) => {
//     console.log('Email sent\n', response);
//   })
//   .catch((error) => {
//     console.error(error);
//   });
// }

// transporter('ifiokabasi.udo@stu.cu.edu.ng', 'ifiokfromoakweb@gmail.com', 'Welcome to NFC Payment', 'Text content of the email', '<strong>HTML content of the email</strong>');

// // transporter.verify((error, _success) => {
// //   if (error) {
// //     console.log("Error while connecting to email server");
// //     logger.log(level.error, error);
// //   } else {
// //     logger.log(level.info, "Server is ready to take our messages");
// //   }
// // });

// export default transporter;
