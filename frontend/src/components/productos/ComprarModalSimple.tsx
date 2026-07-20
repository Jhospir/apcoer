import { API_BASE_URL } from '../../utils/api';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Loader2, Sparkles, ShoppingCart } from 'lucide-react';
import type { Producto } from '../catalogo/ProductoCard';

interface ComprarModalSimpleProps {
  isOpen: boolean;
  onClose: () => void;
  producto: Producto | null;
  user: any;
  onPurchaseSuccess: () => void;
}

const ComprarModalSimple: React.FC<ComprarModalSimpleProps> = ({
  isOpen,
  onClose,
  producto,
  user,
  onPurchaseSuccess
}) => {
  const navigate = useNavigate();

  const [cantidadKg, setCantidadKg] = useState('100');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [compraExito, setCompraExito] = useState(false);
  const [compraResultado, setCompraResultado] = useState<{ orden_id: number; total: number } | null>(null);
  const [compraError, setCompraError] = useState('');

  if (!isOpen || !producto) return null;

  const handleConfirmarCompra = async (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseFloat(cantidadKg);
    if (isNaN(qty) || qty <= 0) {
      setCompraError('Por favor ingresa una cantidad válida en kg.');
      return;
    }

    if (qty > parseFloat(producto.stock_kg.toString())) {
      setCompraError(`La cantidad ingresada supera el stock disponible de ${parseFloat(producto.stock_kg.toString()).toFixed(2)} kg.`);
      return;
    }

    setIsSubmitting(true);
    setCompraError('');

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
          cantidad_kg: qty
        })
      });

      const data = await response.json();
      if (response.ok) {
        setCompraExito(true);
        setCompraResultado({
          orden_id: data.orden_id,
          total: data.total
        });
        onPurchaseSuccess(); // Refrescar stock en pantalla
      } else {
        setCompraError(data.error || 'Ocurrió un error al procesar tu compra.');
      }
    } catch (err) {
      console.error(err);
      setCompraError('Error de red al procesar el pago.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-md">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 animate-in zoom-in-95 duration-200 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {!user ? (
          /* Caso: Usuario no logueado */
          <div className="text-center py-6">
            <ShoppingCart className="w-12 h-12 text-oro mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">Acceso Mayorista Protegido</h3>
            <p className="text-gray-500 text-sm leading-relaxed mb-6">
              Para poder solicitar compras y pedidos de lotes de cacao en el portal de APCOER, es necesario que ingreses con tu cuenta registrada de **Cliente** o **Socio**.
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => {
                  onClose();
                  navigate('/login');
                }}
                className="w-full bg-oro text-white py-3 rounded-xl hover:bg-yellow-600 font-bold transition-all cursor-pointer text-xs"
              >
                Iniciar Sesión
              </button>
              <button
                onClick={() => {
                  onClose();
                  navigate('/register');
                }}
                className="w-full bg-hoja text-white py-3 rounded-xl hover:bg-green-700 font-bold transition-all cursor-pointer text-xs"
              >
                Registrarse como Cliente
              </button>
              <button
                onClick={onClose}
                className="w-full bg-gray-150 text-gray-700 py-3 rounded-xl hover:bg-gray-200 font-bold transition-all cursor-pointer text-xs"
              >
                Cancelar
              </button>
            </div>
          </div>
        ) : compraExito && compraResultado ? (
          /* Caso: Compra exitosa */
          <div className="text-center py-6">
            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <Sparkles className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-black text-gray-900 mb-2">¡Pedido Registrado!</h3>
            <p className="text-gray-500 text-sm mb-6 leading-relaxed">
              Tu orden de compra ha sido enviada con éxito a la administración de APCOER para su validación de pago y despacho.
            </p>
            <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 mb-6 text-left space-y-2">
              <div className="flex justify-between text-xs text-gray-500">
                <span>Nro. de Orden:</span>
                <span className="font-bold text-gray-900 font-mono">#{compraResultado.orden_id}</span>
              </div>
              <div className="flex justify-between text-xs text-gray-500">
                <span>Lote:</span>
                <span className="font-bold text-gray-900 font-mono">{producto.qr_lote}</span>
              </div>
              <div className="flex justify-between text-xs text-gray-500">
                <span>Cantidad:</span>
                <span className="font-bold text-gray-900">{parseFloat(cantidadKg).toFixed(2)} kg</span>
              </div>
              <div className="h-px bg-gray-250 my-2"></div>
              <div className="flex justify-between text-sm font-bold text-gray-900">
                <span>Importe Total:</span>
                <span className="text-green-600 text-base">Bs. {compraResultado.total.toLocaleString('es-BO', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-full bg-cacao text-white py-3 rounded-xl hover:bg-opacity-95 font-bold transition-all text-xs cursor-pointer"
            >
              Entendido
            </button>
          </div>
        ) : (
          /* Caso: Formulario de Compra */
          <div>
            <h3 className="text-2xl font-black text-cacao mb-1">Comprar Lote</h3>
            <p className="text-xs text-gray-500 mb-6 font-mono">Lote: {producto.qr_lote}</p>

            {compraError && (
              <div className="p-3 bg-red-50 border border-red-100 text-red-700 text-xs font-semibold rounded-xl mb-4">
                ❌ {compraError}
              </div>
            )}

            <form onSubmit={handleConfirmarCompra} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Cantidad a comprar (kg)</label>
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
                <p className="text-[10px] text-gray-400 mt-1">Stock máximo disponible: {parseFloat(producto.stock_kg.toString()).toLocaleString()} kg</p>
              </div>

              <div className="bg-gray-50 rounded-2xl p-4 space-y-2 border border-gray-100">
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Precio Unitario:</span>
                  <span className="font-bold text-gray-900">Bs. {parseFloat(producto.precio_unitario.toString()).toFixed(2)} /kg</span>
                </div>
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Cantidad:</span>
                  <span className="font-bold text-gray-900">{parseFloat(cantidadKg || '0').toFixed(2)} kg</span>
                </div>
                <div className="h-px bg-gray-200 my-2"></div>
                <div className="flex justify-between text-sm font-bold text-gray-900">
                  <span>Total estimado:</span>
                  <span className="text-green-600 text-base">
                    Bs. {(parseFloat(cantidadKg || '0') * parseFloat(producto.precio_unitario.toString())).toLocaleString('es-BO', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-oro text-white py-3 rounded-xl hover:bg-yellow-600 font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer text-xs"
                >
                  {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Confirmar Compra
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="bg-gray-100 text-gray-700 px-5 rounded-xl hover:bg-gray-200 font-bold transition-all cursor-pointer text-xs"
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

export default ComprarModalSimple;
