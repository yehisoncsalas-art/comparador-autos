// Recibe los leads del formulario "Prefiero que me contacten" de yehisoncerpa.pages.dev
// (vía la función /api/lead de Cloudflare) y los guarda en la hoja "Leads Página Web Maquilink".
// También envía un correo de aviso al dueño de la cuenta.

const SHEET_ID = '1TchWT3wKCdifclXptINUrYqQZ9kFd3NgVrwLIce_7PM';

function doPost(e) {
  const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  const hoja = SpreadsheetApp.openById(SHEET_ID).getSheets()[0];
  const fecha = Utilities.formatDate(new Date(), 'America/Lima', 'dd/MM/yyyy HH:mm');
  const celular = String(d.celular || '').trim();

  hoja.appendRow([
    fecha,
    String(d.nombre || '').trim(),
    "'" + celular,
    String(d.auto_interes || '').trim(),
    String(d.cuota_estimada || '').trim(),
    String(d.consentimiento || '').trim(),
    'Nuevo',
  ]);

  try {
    let digitos = celular.replace(/\D/g, '');
    if (digitos.length === 9) digitos = '51' + digitos;
    const correo = Session.getEffectiveUser().getEmail();
    MailApp.sendEmail({
      to: correo,
      subject: 'Nuevo lead de tu página: ' + (d.nombre || 'sin nombre'),
      body:
        'Nombre: ' + (d.nombre || '') + '\n' +
        'Celular: ' + celular + '\n' +
        'Auto de interés: ' + (d.auto_interes || '-') + '\n' +
        'Cuota estimada: ' + (d.cuota_estimada || '-') + '\n' +
        'Fecha: ' + fecha + '\n\n' +
        'Escríbele por WhatsApp: https://wa.me/' + digitos + '\n' +
        'Ver todos los leads: https://docs.google.com/spreadsheets/d/' + SHEET_ID,
    });
  } catch (err) {
    console.error('No se pudo enviar el correo de aviso: ' + err);
  }

  return ContentService
    .createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}

// Permite autorizar los permisos desde el editor (Ejecutar > autorizar).
function autorizar() {
  SpreadsheetApp.openById(SHEET_ID).getName();
  MailApp.getRemainingDailyQuota();
}
