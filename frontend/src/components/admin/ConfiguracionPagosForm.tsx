import { API_BASE_URL } from '../../utils/api';
import React, { useState, useEffect } from 'react';
import { Landmark, QrCode, UploadCloud, Loader2, DollarSign } from 'lucide-react';
import type { ConfiguracionPago } from '../catalogo/ComprarModal';

interface ConfiguracionPagosFormProps {
  configPago: ConfiguracionPago | null;
  onSaveSuccess: (updated: ConfiguracionPago) => void;
}

const ConfiguracionPagosForm: React.FC<ConfiguracionPagosFormProps> = ({
  configPago,
  onSaveSuccess
}) => {
  const [bancoDetalles, setBancoDetalles] = useState<string>('');
  const [qrPagoUrl, setQrPagoUrl] = useState<string>('');
  const [usdtBinanceAddress, setUsdtBinanceAddress] = useState<string>('');
  const [usdtBinanceQr, setUsdtBinanceQr] = useState<string>('');
  const [usdtBitgetAddress, setUsdtBitgetAddress] = useState<string>('');
  const [usdtBitgetQr, setUsdtBitgetQr] = useState<string>('');
  const [usdtBybitAddress, setUsdtBybitAddress] = useState<string>('');
  const [usdtBybitQr, setUsdtBybitQr] = useState<string>('');

  const [isSavingConfig, setIsSavingConfig] = useState<boolean>(false);
  const [isUploadingImage, setIsUploadingImage] = useState<string | null>(null);
  const [configSuccess, setConfigSuccess] = useState<string>('');
  const [configError, setConfigError] = useState<string>('');

  useEffect(() => {
    if (configPago) {
      setBancoDetalles(configPago.banco_detalles || '');
      setQrPagoUrl(configPago.qr_pago_url || '');
      setUsdtBinanceAddress(configPago.usdt_binance_address || '');
      setUsdtBinanceQr(configPago.usdt_binance_qr || '');
      setUsdtBitgetAddress(configPago.usdt_bitget_address || '');
      setUsdtBitgetQr(configPago.usdt_bitget_qr || '');
      setUsdtBybitAddress(configPago.usdt_bybit_address || '');
      setUsdtBybitQr(configPago.usdt_bybit_qr || '');
    }
  }, [configPago]);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingConfig(true);
    setConfigSuccess('');
    setConfigError('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/productos/configuracion-pago`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          banco_detalles: bancoDetalles,
          qr_pago_url: qrPagoUrl,
          usdt_binance_address: usdtBinanceAddress,
          usdt_binance_qr: usdtBinanceQr,
          usdt_bitget_address: usdtBitgetAddress,
          usdt_bitget_qr: usdtBitgetQr,
          usdt_bybit_address: usdtBybitAddress,
          usdt_bybit_qr: usdtBybitQr
        })
      });

      const data = await response.json();
      if (response.ok) {
        setConfigSuccess('Configuración de pagos guardada con éxito.');
        onSaveSuccess(data.configuracion);
      } else {
        setConfigError(data.error || 'Error al guardar la configuración.');
      }
    } catch (err) {
      console.error(err);
      setConfigError('Error de red al guardar la configuración.');
    } finally {
      setIsSavingConfig(false);
    }
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>, fieldName: string) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    setIsUploadingImage(fieldName);

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      try {
        const token = localStorage.getItem('token');
        const base64Content = reader.result as string;

        const response = await fetch(`${API_BASE_URL}/productos/upload`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            file_name: file.name,
            file_data: base64Content
          })
        });

        const data = await response.json();
        if (response.ok) {
          let newBancoDetalles = bancoDetalles;
          let newQrPagoUrl = qrPagoUrl;
          let newUsdtBinanceAddress = usdtBinanceAddress;
          let newUsdtBinanceQr = usdtBinanceQr;
          let newUsdtBitgetAddress = usdtBitgetAddress;
          let newUsdtBitgetQr = usdtBitgetQr;
          let newUsdtBybitAddress = usdtBybitAddress;
          let newUsdtBybitQr = usdtBybitQr;

          if (fieldName === 'qr_pago_url') {
            setQrPagoUrl(data.url);
            newQrPagoUrl = data.url;
          } else if (fieldName === 'usdt_binance_qr') {
            setUsdtBinanceQr(data.url);
            newUsdtBinanceQr = data.url;
          } else if (fieldName === 'usdt_bitget_qr') {
            setUsdtBitgetQr(data.url);
            newUsdtBitgetQr = data.url;
          } else if (fieldName === 'usdt_bybit_qr') {
            setUsdtBybitQr(data.url);
            newUsdtBybitQr = data.url;
          }

          // Guardar inmediatamente en la base de datos
          const saveRes = await fetch(`${API_BASE_URL}/productos/configuracion-pago`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              banco_detalles: newBancoDetalles,
              qr_pago_url: newQrPagoUrl,
              usdt_binance_address: newUsdtBinanceAddress,
              usdt_binance_qr: newUsdtBinanceQr,
              usdt_bitget_address: newUsdtBitgetAddress,
              usdt_bitget_qr: newUsdtBitgetQr,
              usdt_bybit_address: newUsdtBybitAddress,
              usdt_bybit_qr: newUsdtBybitQr
            })
          });

          if (saveRes.ok) {
            const saveData = await saveRes.json();
            onSaveSuccess(saveData.configuracion);
            setConfigSuccess('Imagen subida y guardada con éxito.');
          } else {
            alert('Error al guardar la imagen en la configuración.');
          }
        } else {
          alert('Error al subir la imagen.');
        }
      } catch (err) {
        console.error(err);
        alert('Error al subir el archivo.');
      } finally {
        setIsUploadingImage(null);
      }
    };
  };

  return (
    <div className="max-w-3xl bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.03)] border border-primary-100/50 p-8">
      <div className="mb-6 border-b border-primary-100/50 pb-4">
        <h2 className="text-lg font-bold text-gray-900">Editar Métodos de Pago Mayorista</h2>
        <p className="text-xs text-gray-500 mt-1">Configura las cuentas y códigos QR que se mostrarán en la interfaz del cliente al comprar.</p>
      </div>

      <form onSubmit={handleSaveConfig} className="space-y-8">
        {configSuccess && (
          <div className="p-4 bg-green-50 border border-green-150 rounded-2xl text-xs text-green-700 font-semibold">
            {configSuccess}
          </div>
        )}
        {configError && (
          <div className="p-4 bg-red-50 border border-red-150 rounded-2xl text-xs text-red-700 font-semibold">
            {configError}
          </div>
        )}

        {/* Banco */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-cacao flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
            <Landmark className="w-4 h-4 text-oro" /> 1. Transferencia Bancaria
          </h3>
          <div>
            <label className="text-[10px] text-gray-400 font-bold uppercase block mb-1">Detalles de Cuenta (Banco, Titular, Nro Cuenta)</label>
            <textarea
              rows={3}
              value={bancoDetalles}
              onChange={(e) => setBancoDetalles(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl focus:ring-cacao focus:border-cacao block p-3 transition-colors resize-none leading-relaxed font-mono text-xs"
              placeholder="Banco Unión..."
            />
          </div>
        </div>

        {/* Pago QR General */}
        <div className="space-y-4 pt-6 border-t border-primary-50">
          <h3 className="text-sm font-bold text-cacao flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
            <QrCode className="w-4 h-4 text-oro" /> 2. Pago QR General
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            <div className="md:col-span-2">
              <label className="text-[10px] text-gray-400 font-bold uppercase block mb-2">Código QR General de Cobro</label>
              <label className="flex flex-col items-center justify-center p-4 bg-gray-50 border border-dashed border-gray-200 rounded-2xl cursor-pointer hover:bg-primary-50/20 hover:border-cacao transition-colors text-center">
                {isUploadingImage === 'qr_pago_url' ? (
                  <>
                    <Loader2 className="animate-spin text-cacao w-5 h-5 mb-1" />
                    <span className="text-xs text-gray-400">Subiendo código QR...</span>
                  </>
                ) : (
                  <>
                    <UploadCloud className="text-gray-400 w-6 h-6 mb-1" />
                    <span className="text-xs text-gray-600 font-semibold">Subir QR de Pago</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleUploadImage(e, 'qr_pago_url')}
                  className="hidden"
                />
              </label>
            </div>
            <div className="flex justify-center">
              {qrPagoUrl ? (
                <div className="relative group rounded-xl overflow-hidden border p-1 bg-white shadow-sm">
                  <img
                    src={`${API_BASE_URL}${qrPagoUrl}`}
                    alt="QR General"
                    className="w-24 h-24 object-contain"
                  />
                </div>
              ) : (
                <div className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-150 flex items-center justify-center text-[10px] text-gray-400 text-center p-2 italic bg-gray-50">
                  Sin código QR
                </div>
              )}
            </div>
          </div>
        </div>

        {/* USDT (Binance, Bitget, Bybit) */}
        <div className="space-y-6 pt-6 border-t border-primary-50">
          <h3 className="text-sm font-bold text-cacao flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
            <DollarSign className="w-4 h-4 text-oro" /> 3. Redes de Criptomonedas (USDT - Tron / BEP20)
          </h3>

          {/* Binance */}
          <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 space-y-4">
            <h4 className="font-bold text-xs text-gray-700 uppercase tracking-wide">USDT en Binance</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              <div className="md:col-span-2 space-y-3">
                <div>
                  <label className="text-[10px] text-gray-400 font-bold uppercase block mb-1">Dirección de Billetera (Binance)</label>
                  <input
                    type="text"
                    value={usdtBinanceAddress}
                    onChange={(e) => setUsdtBinanceAddress(e.target.value)}
                    className="w-full bg-white border border-gray-200 text-gray-900 text-xs rounded-xl focus:ring-cacao focus:border-cacao block p-2.5 transition-colors font-mono"
                    placeholder="0x..."
                  />
                </div>
                <div>
                  <label className="flex flex-col items-center justify-center p-3 bg-white border border-dashed border-gray-200 rounded-xl cursor-pointer hover:bg-primary-50/10 hover:border-cacao transition-colors text-center text-xs">
                    {isUploadingImage === 'usdt_binance_qr' ? (
                      <Loader2 className="animate-spin text-cacao w-4 h-4" />
                    ) : (
                      <span className="font-bold text-gray-600 flex items-center gap-1"><UploadCloud className="w-3.5 h-3.5" /> Subir QR USDT</span>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleUploadImage(e, 'usdt_binance_qr')}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
              <div className="flex justify-center">
                {usdtBinanceQr ? (
                  <img
                    src={`${API_BASE_URL}${usdtBinanceQr}`}
                    alt="QR Binance"
                    className="w-24 h-24 object-contain bg-white border rounded-xl p-1"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-xl border border-dashed flex items-center justify-center text-[10px] text-gray-400 text-center italic bg-white p-2">
                    Sin QR
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bitget */}
          <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 space-y-4">
            <h4 className="font-bold text-xs text-gray-700 uppercase tracking-wide">USDT en Bitget</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              <div className="md:col-span-2 space-y-3">
                <div>
                  <label className="text-[10px] text-gray-400 font-bold uppercase block mb-1">Dirección de Billetera (Bitget)</label>
                  <input
                    type="text"
                    value={usdtBitgetAddress}
                    onChange={(e) => setUsdtBitgetAddress(e.target.value)}
                    className="w-full bg-white border border-gray-200 text-gray-900 text-xs rounded-xl focus:ring-cacao focus:border-cacao block p-2.5 transition-colors font-mono"
                    placeholder="0x..."
                  />
                </div>
                <div>
                  <label className="flex flex-col items-center justify-center p-3 bg-white border border-dashed border-gray-200 rounded-xl cursor-pointer hover:bg-primary-50/10 hover:border-cacao transition-colors text-center text-xs">
                    {isUploadingImage === 'usdt_bitget_qr' ? (
                      <Loader2 className="animate-spin text-cacao w-4 h-4" />
                    ) : (
                      <span className="font-bold text-gray-600 flex items-center gap-1"><UploadCloud className="w-3.5 h-3.5" /> Subir QR USDT</span>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleUploadImage(e, 'usdt_bitget_qr')}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
              <div className="flex justify-center">
                {usdtBitgetQr ? (
                  <img
                    src={`${API_BASE_URL}${usdtBitgetQr}`}
                    alt="QR Bitget"
                    className="w-24 h-24 object-contain bg-white border rounded-xl p-1"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-xl border border-dashed flex items-center justify-center text-[10px] text-gray-400 text-center italic bg-white p-2">
                    Sin QR
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bybit */}
          <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 space-y-4">
            <h4 className="font-bold text-xs text-gray-700 uppercase tracking-wide">USDT en Bybit</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              <div className="md:col-span-2 space-y-3">
                <div>
                  <label className="text-[10px] text-gray-400 font-bold uppercase block mb-1">Dirección de Billetera (Bybit)</label>
                  <input
                    type="text"
                    value={usdtBybitAddress}
                    onChange={(e) => setUsdtBybitAddress(e.target.value)}
                    className="w-full bg-white border border-gray-200 text-gray-900 text-xs rounded-xl focus:ring-cacao focus:border-cacao block p-2.5 transition-colors font-mono"
                    placeholder="0x..."
                  />
                </div>
                <div>
                  <label className="flex flex-col items-center justify-center p-3 bg-white border border-dashed border-gray-200 rounded-xl cursor-pointer hover:bg-primary-50/10 hover:border-cacao transition-colors text-center text-xs">
                    {isUploadingImage === 'usdt_bybit_qr' ? (
                      <Loader2 className="animate-spin text-cacao w-4 h-4" />
                    ) : (
                      <span className="font-bold text-gray-600 flex items-center gap-1"><UploadCloud className="w-3.5 h-3.5" /> Subir QR USDT</span>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleUploadImage(e, 'usdt_bybit_qr')}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
              <div className="flex justify-center">
                {usdtBybitQr ? (
                  <img
                    src={`${API_BASE_URL}${usdtBybitQr}`}
                    alt="QR Bybit"
                    className="w-24 h-24 object-contain bg-white border rounded-xl p-1"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-xl border border-dashed flex items-center justify-center text-[10px] text-gray-400 text-center italic bg-white p-2">
                    Sin QR
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>

        {/* Guardar configuracion */}
        <button
          type="submit"
          disabled={isSavingConfig}
          className="w-full btn-primary py-3 px-6 text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {isSavingConfig ? (
            <>
              <Loader2 className="animate-spin w-4 h-4" />
              <span>Guardando Configuración...</span>
            </>
          ) : (
            <span>Guardar Configuración de Pagos</span>
          )}
        </button>
      </form>
    </div>
  );
};

export default ConfiguracionPagosForm;
