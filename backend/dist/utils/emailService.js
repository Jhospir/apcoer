"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailService = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
class EmailService {
    static getTransporter() {
        // Si existen credenciales SMTP en .env las usa, de lo contrario simula o usa Ethereal / SMTP test
        const host = process.env.SMTP_HOST || 'smtp.gmail.com';
        const port = Number(process.env.SMTP_PORT) || 587;
        const user = process.env.SMTP_USER || '';
        const pass = process.env.SMTP_PASS || '';
        if (user && pass) {
            return nodemailer_1.default.createTransport({
                host,
                port,
                secure: port === 465,
                auth: { user, pass }
            });
        }
        // Fallback: modo desarrollo / simulación segura con logs enriquecidos
        return {
            sendMail: async (mailOptions) => {
                console.log('\n======================================================');
                console.log('📧 [EMAIL SIMULATOR] Correo enviado a Administrador');
                console.log(`Para: ${mailOptions.to}`);
                console.log(`Asunto: ${mailOptions.subject}`);
                console.log('------------------------------------------------------');
                console.log(`Contenido:\n${mailOptions.text || 'Ver contenido HTML'}`);
                console.log('======================================================\n');
                return { messageId: 'simulated-' + Date.now() };
            }
        };
    }
    static async sendPendingPurchaseNotification(adminEmail, data) {
        const transporter = this.getTransporter();
        const fromAddress = process.env.SMTP_FROM || '"Sistema APCOER" <notificaciones@apcoer.org>';
        const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; background-color: #f4f6f8; margin: 0; padding: 20px; }
          .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; shadow: 0 4px 12px rgba(0,0,0,0.1); }
          .header { background-color: #3E2723; color: #ffffff; padding: 25px; text-align: center; }
          .header h1 { margin: 0; font-size: 24px; color: #D4AF37; }
          .content { padding: 30px; color: #333333; line-height: 1.6; }
          .badge { display: inline-block; background-color: #FFF3E0; color: #E65100; font-weight: bold; padding: 6px 12px; border-radius: 20px; font-size: 13px; margin-bottom: 15px; }
          .details-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          .details-table td { padding: 12px 0; border-bottom: 1px solid #eeeeee; }
          .details-table td.label { font-weight: bold; color: #555555; width: 40%; }
          .details-table td.value { color: #111111; font-weight: 500; }
          .btn { display: inline-block; background-color: #2E7D32; color: #ffffff !important; text-decoration: none; padding: 14px 28px; border-radius: 10px; font-weight: bold; text-align: center; margin-top: 20px; }
          .footer { background-color: #f9fafb; padding: 15px; text-align: center; font-size: 12px; color: #888888; border-top: 1px solid #eeeeee; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🍫 APCOER SRL</h1>
            <p style="margin: 5px 0 0 0; opacity: 0.9;">Notificación de Compra Pendiente</p>
          </div>
          <div class="content">
            <div class="badge">⚠️ Nueva Compra de Producto Pendiente de Revisión</div>
            <p>Estimado Administrador,</p>
            <p>Se ha registrado una nueva orden de compra realizada por un cliente en la plataforma y requiere tu revisión o confirmación de pago:</p>
            
            <table class="details-table">
              <tr>
                <td class="label">Nº Orden:</td>
                <td class="value">#ORD-${data.ordenId}</td>
              </tr>
              <tr>
                <td class="label">Cliente:</td>
                <td class="value">${data.clienteNombre} (${data.clienteEmail})</td>
              </tr>
              <tr>
                <td class="label">Producto:</td>
                <td class="value">${data.productoNombre}</td>
              </tr>
              <tr>
                <td class="label">Cantidad:</td>
                <td class="value">${data.cantidadKg} kg</td>
              </tr>
              <tr>
                <td class="label">Monto Total:</td>
                <td class="value" style="color: #2E7D32; font-size: 18px; font-weight: bold;">Bs. ${data.total}</td>
              </tr>
              <tr>
                <td class="label">Forma de Pago:</td>
                <td class="value">${data.formaPago || 'No especificada'}</td>
              </tr>
              <tr>
                <td class="label">Dirección Entrega:</td>
                <td class="value">${data.direccionEntrega || 'Retiro en almacén / Por coordinar'}</td>
              </tr>
            </table>

            <div style="text-align: center; margin-top: 25px;">
              <a href="http://localhost:5173/dashboard/admin/ordenes" class="btn">Revisar Órdenes en el Dashboard</a>
            </div>
          </div>
          <div class="footer">
            <p>Este es un correo automático generado por el Sistema de Gestión de Cacao APCOER.</p>
          </div>
        </div>
      </body>
      </html>
    `;
        const textContent = `
      APCOER SRL - Notificación de Compra Pendiente
      --------------------------------------------------
      Se ha registrado una nueva orden de compra #ORD-${data.ordenId}.
      Cliente: ${data.clienteNombre} (${data.clienteEmail})
      Producto: ${data.productoNombre} (${data.cantidadKg} kg)
      Total: Bs. ${data.total}
      Forma de Pago: ${data.formaPago || 'No especificada'}
      Dirección: ${data.direccionEntrega || 'No especificada'}
      
      Revisar en: http://localhost:5173/dashboard/admin/ordenes
    `;
        try {
            await transporter.sendMail({
                from: fromAddress,
                to: adminEmail,
                subject: `🚨 [APCOER] Compra Pendiente #ORD-${data.ordenId} - Cliente: ${data.clienteNombre}`,
                text: textContent,
                html: htmlContent
            });
        }
        catch (error) {
            console.error('Error enviando notificación por correo:', error);
        }
    }
}
exports.EmailService = EmailService;
