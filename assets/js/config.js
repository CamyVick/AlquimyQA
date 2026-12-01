/* ==========================================================================
   AcadêmiQa — Configuração do site
   Edite SOMENTE este arquivo para ligar o formulário e os contatos.
   ========================================================================== */
window.ACADEMIQA_CONFIG = {
  // WhatsApp com DDI + DDD + número, apenas dígitos. Ex.: 5591988887777
  // ⚠ Valor de exemplo — troque pelo número real da AcadêmiQa.
  whatsappNumber: "91983530368",

  // Perfil do Instagram (URL completa).
  // ⚠ Valor de exemplo — troque pelo perfil real.
  instagramUrl: "https://www.instagram.com/academiqa/",

  // Como o formulário envia a solicitação:
  //   "whatsapp" → abre o WhatsApp com a mensagem pronta (não precisa de servidor)
  //   "endpoint" → envia JSON (POST) para o sistema de atendimento em endpointUrl
  //   "both"     → envia para o endpoint E abre o WhatsApp
  formMode: "whatsapp",

  // URL do sistema de atendimento / CRM / automação (Make, Zapier, n8n, Formspree etc.).
  // Usado quando formMode for "endpoint" ou "both".
  endpointUrl: "",

  // Mensagem padrão do botão flutuante de WhatsApp.
  whatsappDefaultMessage: "Olá! Gostaria de saber mais sobre os serviços da AcadêmiQa.",

  // Tempo mínimo (segundos) entre dois envios do mesmo navegador (anti-spam simples).
  minSecondsBetweenSubmits: 20
};
