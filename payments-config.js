/*
  PIXELYTICS PAYMENT SETTINGS: edit this file to turn on online payments.
  Nothing here is a secret. These are public payment links and the account details
  you want clients to see. Leave a value empty ('') and the checkout page will say
  "details will be sent on WhatsApp" instead.
*/
window.PIXELYTICS_PAY = {
  whatsapp: '923472811951',

  // Pakistan: paste your Safepay "Quick Link" URL for each package (create them in your Safepay dashboard).
  safepay: {
    'starter': '',
    'seo': '',
    'dashboard': '',
    'automation': '',
    'report': '',
    'seo-monthly': '',
    'bot-care': ''
  },

  // Pakistan: bank / Raast / wallet details shown for manual transfer.
  bank: {
    accountTitle: '',
    bankName: '',
    iban: '',
    raastId: '',
    jazzcash: '',
    easypaisa: ''
  }
};
