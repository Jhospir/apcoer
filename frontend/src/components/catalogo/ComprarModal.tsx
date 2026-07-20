import { API_BASE_URL } from '../../utils/api';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Loader2, Sparkles, Copy } from 'lucide-react';
import type { Producto } from './ProductoCard';

export interface ConfiguracionPago {
  banco_detalles: string;
  qr_pago_url: string;
  usdt_binance_address: string;
  usdt_binance_qr: string;
  usdt_bitget_address: string;
  usdt_bitget_qr: string;
  usdt_bybit_address: string;
  usdt_bybit_qr: string;
}

interface ComprarModalProps {
  isOpen: boolean;
  onClose: () => void;
  producto: Producto | null;
  configPago: ConfiguracionPago | null;
  onPurchaseSuccess: () => void;
}

const ComprarModal: React.FC<ComprarModalProps> = ({
  isOpen,
  onClose,
  producto,
  configPago,
  onPurchaseSuccess
}) => {
  const navigate = useNavigate();

  // Formulario y Estados Locales
  const [cantidadKg, setCantidadKg] = useState<string>('100');
  const [direccionEntrega, setDireccionEntrega] = useState<string>('');
  const [formaPago, setFormaPago] = useState<string>('TRANSFERENCIA');
  const [selectedExchange, setSelectedExchange] = useState<'Binance' | 'Bitget' | 'Bybit'>('Binance');

  // Estados de envío y respuesta
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [compraExito, setCompraExito] = useState<boolean>(false);
  const [compraResultado, setCompraResultado] = useState<{ orden_id: number; total: number } | null>(null);
  const [compraError, setCompraError] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen || !producto) return null;

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleComprar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!direccionEntrega.trim()) {
      setCompraError('La dirección de entrega es obligatoria.');
      return;
    }

    setIsSubmitting(true);
    setCompraError('');
    setCompraExito(false);

    const exactFormaPago = formaPago === 'USDT'
      ? `USDT (${selectedExchange})`
      : formaPago === 'QR'
        ? 'Pago QR'
        : 'Transferencia Bancaria';

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/productos/comprar`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          producto_id: producto.id,
          cantidad_kg: parseFloat(cantidadKg),
          direccion_entrega: direccionEntrega,
          forma_pago: exactFormaPago
        })
      });

      const data = await response.json();
      if (response.ok) {
        setCompraExito(true);
        setCompraResultado({
          orden_id: data.orden_id,
          total: data.total
        });
        setDireccionEntrega('');
        setCantidadKg('100');
        onPurchaseSuccess(); // Informar al padre para refrescar stock
      } else {
        setCompraError(data.error || 'Ocurrió un error al procesar tu compra.');
      }
    } catch (err) {
      console.error(err);
      setCompraError('Error de red al procesar el pedido.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getUSDTDetails = () => {
    if (!configPago) return { address: '', qr: '' };
    if (selectedExchange === 'Binance') {
      return { address: configPago.usdt_binance_address, qr: configPago.usdt_binance_qr };
    } else if (selectedExchange === 'Bitget') {
      return { address: configPago.usdt_bitget_address, qr: configPago.usdt_bitget_qr };
    } else {
      return { address: configPago.usdt_bybit_address, qr: configPago.usdt_bybit_qr };
    }
  };

  const usdtDetails = getUSDTDetails();

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-md">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 animate-in zoom-in-95 duration-200 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {compraExito && compraResultado ? (
          /* Compra exitosa */
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-2">
              <Sparkles className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-black text-gray-900">¡Pedido Registrado!</h3>
            <p className="text-gray-500 text-xs leading-relaxed">
              Tu orden de compra ha sido enviada con éxito. Por favor adjunta el comprobante para proceder.
            </p>
            <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 text-left space-y-2">
              <div className="flex justify-between text-xs text-gray-500">
                <span>Nro. de Orden:</span>
                <span className="font-bold text-gray-900 font-mono">#{compraResultado.orden_id}</span>
              </div>
              <div className="flex justify-between text-xs text-gray-500">
                <span>Total Facturado:</span>
                <span className="font-bold text-green-600">
                  Bs. {compraResultado.total.toLocaleString('es-BO', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-2 pt-2">
              <button
                onClick={() => {
                  onClose();
                  navigate('/dashboard/cliente/pedidos');
                }}
                className="w-full btn-primary text-xs py-2.5"
              >
                Ir a Mis Pedidos
              </button>
              <button
                onClick={() => setCompraExito(false)}
                className="w-full btn-secondary text-xs py-2.5"
              >
                Comprar de nuevo
              </button>
            </div>
          </div>
        ) : (
          /* Formulario de Compra */
          <div>
            <h3 className="text-2xl font-black text-cacao mb-1">Comprar Lote</h3>
            <p className="text-xs text-gray-500 mb-6 font-mono">Lote: {producto.qr_lote}</p>

            {compraError && (
              <div className="p-3 bg-red-50 border border-red-100 text-red-700 text-xs font-semibold rounded-xl mb-4">
                ❌ {compraError}
              </div>
            )}

            <form onSubmit={handleComprar} className="space-y-4">
              {/* Cantidad */}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                  Cantidad a comprar (kg)
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  max={producto.stock_kg}
                  value={cantidadKg}
                  onChange={(e) => setCantidadKg(e.target.value)}
                  placeholder="Cantidad en kg"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-oro focus:border-oro transition-all font-bold text-sm"
                />
                <p className="text-[10px] text-gray-400 mt-1">
                  Stock disponible: {parseFloat(producto.stock_kg.toString()).toLocaleString()} kg
                </p>
              </div>

              {/* Dirección */}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                  Dirección de Entrega
                </label>
                <textarea
                  required
                  rows={2}
                  value={direccionEntrega}
                  onChange={(e) => setDireccionEntrega(e.target.value)}
                  placeholder="Calle, Número, Zona, Ciudad..."
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-oro focus:border-oro transition-all text-xs resize-none"
                />
              </div>

              {/* Método de Pago */}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                  Forma de Pago
                </label>
                <select
                  value={formaPago}
                  onChange={(e) => setFormaPago(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-oro focus:border-oro transition-all text-xs"
                >
                  <option value="TRANSFERENCIA">Transferencia Bancaria</option>
                  <option value="QR">Pago QR</option>
                  <option value="USDT">Criptomonedas (USDT)</option>
                </select>
              </div>

              {/* Detalles del Pago Dinámico */}
              {configPago && (
                <div className="p-4 bg-primary-50 rounded-2xl border border-primary-100/30 text-xs">
                  {formaPago === 'TRANSFERENCIA' && (
                    <div className="space-y-1">
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block mb-1">
                        Cuentas Bancarias Autorizadas
                      </span>
                      <p className="text-gray-700 whitespace-pre-line font-medium leading-relaxed font-mono text-[10px]">
                        {configPago.banco_detalles}
                      </p>
                    </div>
                  )}

                  {formaPago === 'QR' && (
                    <div className="text-center space-y-2">
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block mb-1">
                        Escanear QR para Pagar
                      </span>
                      {configPago.qr_pago_url ? (
                        <img
                          src={`${API_BASE_URL}${configPago.qr_pago_url}`}
                          alt="QR Pago"
                          className="w-30 h-90 mx-auto object-contain bg-white rounded-xl border p-2 shadow-sm"
                        />
                      ) : (
                        <p className="text-gray-400 italic">QR no configurado por el Administrador.</p>
                      )}
                    </div>
                  )}

                  {formaPago === 'USDT' && (
                    <div className="space-y-3">
                      {/* Selector de Exchange */}
                      <div className="flex gap-1 p-1 bg-gray-150 rounded-xl">
                        {['Binance', 'Bitget', 'Bybit'].map((exch) => (
                          <button
                            key={exch}
                            type="button"
                            onClick={() => setSelectedExchange(exch as any)}
                            className={`flex-1 py-1.5 rounded-lg text-center font-bold transition-all text-[10px] ${
                              selectedExchange === exch
                                ? 'bg-white text-cacao shadow-sm'
                                : 'text-gray-500 hover:text-gray-800'
                            }`}
                          >
                            {exch}
                          </button>
                        ))}
                      </div>

                      {/* Billetera USDT */}
                      {usdtDetails.address ? (
                        <div className="space-y-2">
                          <div className="flex justify-between items-center bg-white p-2 rounded-xl border border-gray-100">
                            <span className="font-mono text-[9px] truncate max-w-[200px] text-gray-700">
                              {usdtDetails.address}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopy(usdtDetails.address)}
                              className="text-xs text-cacao hover:text-oro font-bold shrink-0 ml-1.5"
                            >
                              {copied ? '¡Copiado!' : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                          {usdtDetails.qr && (
                            <img
                              src={`${API_BASE_URL}${usdtDetails.qr}`}
                              alt="QR USDT"
                              className="w-70 h-70 mx-auto object-contain bg-white border rounded-xl p-1.5 shadow-sm"
                            />
                          )}
                        </div>
                      ) : (
                        <p className="text-gray-400 italic text-center">Billetera no configurada por el Administrador.</p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Resumen de Compra */}
              <div className="bg-gray-50 rounded-2xl p-4 space-y-2 border border-gray-100">
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Total estimado:</span>
                  <span className="text-green-600 text-sm font-bold">
                    Bs. {(
                      parseFloat(cantidadKg || '0') * parseFloat(producto.precio_unitario.toString())
                    ).toLocaleString('es-BO', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {/* Acciones */}
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-oro text-white py-3 rounded-xl hover:bg-yellow-600 font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer text-xs"
                >
                  {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Confirmar Compra
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="bg-gray-150 text-gray-700 px-5 rounded-xl hover:bg-gray-200 font-bold transition-all text-xs cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default ComprarModal;
