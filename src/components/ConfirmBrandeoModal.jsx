import React, { useState, useEffect } from 'react';
import { X, Sparkles, Check, User, MessageSquare, AlertCircle, Package, AlertTriangle, Plus } from 'lucide-react';
import { findMatchingModel, modelToSlug } from '../utils/inventarioUtils';

export default function ConfirmBrandeoModal({
  equipo,
  inventario = [],
  defaultBrander = '',
  onAddNewModel,
  onClose,
  onConfirm
}) {
  const [branderName, setBranderName] = useState(defaultBrander || localStorage.getItem('last_brander_name') || '');
  const [comentarios, setComentarios] = useState(
    equipo?.notasBrandeo || equipo?.especificacionesBrandeo || equipo?.comentariosBrandeo || equipo?.comentario || ''
  );
  const [selectedModelId, setSelectedModelId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showQuickAddModel, setShowQuickAddModel] = useState(false);
  const [quickNewModelName, setQuickNewModelName] = useState('');
  const [isCreatingQuick, setIsCreatingQuick] = useState(false);

  // Quick create new brandeo model on the fly
  const handleQuickCreateModel = async () => {
    if (!quickNewModelName.trim()) return;
    if (!onAddNewModel) return;

    try {
      setIsCreatingQuick(true);
      const name = quickNewModelName.trim();
      const slug = modelToSlug(name);
      await onAddNewModel({
        id: slug,
        modelo: name,
        descripcion: 'Kit de vinilos para restauración y alistamiento',
        disponibles: 1, // Se inicializa en 1 para que al descontar 1 quede en 0
        minimoAlerta: 3,
        totalConsumidos: 0
      });
      setSelectedModelId(slug);
      setQuickNewModelName('');
      setShowQuickAddModel(false);
    } catch (e) {
      console.error('Error al agregar modelo rápido:', e);
    } finally {
      setIsCreatingQuick(false);
    }
  };

  // Pre-select matching model on mount / equipo change
  useEffect(() => {
    if (equipo) {
      setComentarios(equipo.notasBrandeo || equipo.especificacionesBrandeo || equipo.comentariosBrandeo || equipo.comentario || '');
    }
    if (equipo && inventario.length > 0) {
      const match = findMatchingModel(equipo.tipoEquipo || equipo.modelo, inventario);
      if (match) {
        setSelectedModelId(match.id);
      } else {
        setSelectedModelId(inventario[0].id);
      }
    }
  }, [equipo, inventario]);

  if (!equipo) return null;

  const currentSelectedModel = inventario.find(m => m.id === selectedModelId) || null;
  const currentDisponibles = currentSelectedModel ? (Number(currentSelectedModel.disponibles) || 0) : 0;
  const newDisponibles = Math.max(0, currentDisponibles - 1);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    if (branderName) {
      localStorage.setItem('last_brander_name', branderName.trim());
    }
    onConfirm(equipo.id, {
      usuarioBrandeo: branderName.trim() || 'Técnico de Brandeo',
      comentariosBrandeo: comentarios.trim(),
      tipoBrandeoUsado: currentSelectedModel ? currentSelectedModel.modelo : (equipo.tipoEquipo || equipo.modelo || ''),
      inventarioId: selectedModelId || null
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div style={{
          padding: '14px 18px',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: 'var(--primary-light)',
          flexShrink: 0
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              backgroundColor: '#8b5cf6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff'
            }}>
              <Sparkles size={18} />
            </div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-main)', margin: 0 }}>
              Confirmar Brandeo Realizado
            </h2>
          </div>
          <button 
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="modal-form" style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, overflow: 'hidden' }}>
          <div className="modal-body-scroll" style={{ flex: 1, minHeight: 0, overflowY: 'auto', WebkitOverflowScrolling: 'touch', padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            
            {/* Equipment Summary Card */}
            <div style={{
              padding: '14px 16px',
              borderRadius: '10px',
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-color)',
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '12px'
            }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '600' }}>
                  Equipo / Modelo:
                </span>
                <p style={{ fontSize: '0.95rem', fontWeight: '700', color: '#0284c7', display: 'flex', alignItems: 'center', gap: '6px', margin: '2px 0 0 0' }}>
                  <span>{equipo.tipoEquipo || equipo.modelo || 'N/A'}</span>
                  <span style={{
                    padding: '1px 6px',
                    borderRadius: '6px',
                    backgroundColor: (equipo.prioridadBrandeo || 'URGENTE').toUpperCase() === 'MEDIO' ? '#f59e0b' : ((equipo.prioridadBrandeo || 'URGENTE').toUpperCase() === 'BAJO' ? '#3b82f6' : '#8b5cf6'),
                    color: '#ffffff',
                    fontSize: '0.7rem',
                    fontWeight: '800'
                  }}>
                    🎨 {(equipo.prioridadBrandeo || 'URGENTE').toUpperCase()}
                  </span>
                </p>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '600' }}>
                  Cliente:
                </span>
                <p style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--text-main)', margin: '2px 0 0 0' }}>
                  {equipo.cliente || 'Sin cliente asignado'}
                </p>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '600' }}>
                  Activo:
                </span>
                <p style={{ fontSize: '0.9rem', fontFamily: 'var(--font-mono)', fontWeight: '700', margin: '2px 0 0 0' }}>
                  {equipo.activo || 'N/A'}
                </p>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '600' }}>
                  Serie:
                </span>
                <p style={{ fontSize: '0.9rem', fontFamily: 'var(--font-mono)', fontWeight: '700', margin: '2px 0 0 0' }}>
                  {equipo.serie || 'N/A'}
                </p>
              </div>
            </div>

            {/* SELECCIÓN DE TIPO DE BRANDEO UTILIZADO Y DESCUENTO AUTOMÁTICO DE STOCK */}
            {inventario.length > 0 && (
              <div style={{
                padding: '14px 16px',
                borderRadius: '10px',
                backgroundColor: 'rgba(139, 92, 246, 0.08)',
                border: '1px solid rgba(139, 92, 246, 0.25)',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: '800', color: 'var(--text-main)' }}>
                  <Package size={16} color="var(--primary)" />
                  <span>Tipo de Brandeo Utilizado (Se descontará 1 unidad):</span>
                </label>
                
                <select
                  className="form-control"
                  value={selectedModelId}
                  onChange={(e) => setSelectedModelId(e.target.value)}
                  style={{ fontWeight: '700', height: '38px', fontSize: '0.9rem' }}
                >
                  {inventario.map(item => (
                    <option key={item.id} value={item.id}>
                      {item.modelo} ({item.disponibles} disponibles)
                    </option>
                  ))}
                </select>

                {/* Quick Add Model on the fly */}
                {onAddNewModel && (
                  <div>
                    <button
                      type="button"
                      onClick={() => setShowQuickAddModel(!showQuickAddModel)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--primary)',
                        fontSize: '0.78rem',
                        fontWeight: '700',
                        cursor: 'pointer',
                        padding: '2px 0',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      <Plus size={13} strokeWidth={3} />
                      <span>{showQuickAddModel ? 'Ocultar' : '¿Usaste otro tipo de brandeo no listado? Agrégalo aquí'}</span>
                    </button>

                    {showQuickAddModel && (
                      <div style={{
                        padding: '10px 12px',
                        borderRadius: '8px',
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-color)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                        marginTop: '6px'
                      }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: '800', color: 'var(--text-main)' }}>
                          Registrar nuevo tipo de brandeo al instante:
                        </span>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Nombre del modelo (ej: Canto Touch)..."
                            value={quickNewModelName}
                            onChange={(e) => setQuickNewModelName(e.target.value)}
                            style={{ fontSize: '0.82rem', height: '34px' }}
                          />
                          <button
                            type="button"
                            onClick={handleQuickCreateModel}
                            disabled={!quickNewModelName.trim() || isCreatingQuick}
                            style={{
                              height: '34px',
                              padding: '0 12px',
                              backgroundColor: '#8b5cf6',
                              color: '#ffffff',
                              border: 'none',
                              borderRadius: '6px',
                              fontSize: '0.78rem',
                              fontWeight: '800',
                              cursor: quickNewModelName.trim() ? 'pointer' : 'not-allowed',
                              whiteSpace: 'nowrap'
                            }}
                          >
                            {isCreatingQuick ? 'Creando...' : 'Crear y Usar'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Stock Deduction Preview */}
                {currentSelectedModel && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '0.8rem',
                    paddingTop: '4px'
                  }}>
                    <span style={{ color: 'var(--text-muted)' }}>
                      Saldo en inventario:
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '800' }}>
                      <span style={{ color: currentDisponibles <= 0 ? 'var(--danger)' : 'var(--text-main)' }}>
                        {currentDisponibles} disp.
                      </span>
                      <span>➔</span>
                      <span style={{ color: newDisponibles <= 0 ? 'var(--danger)' : 'var(--success)' }}>
                        {newDisponibles} restantes
                      </span>
                    </div>
                  </div>
                )}

                {currentDisponibles <= 0 && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '0.76rem',
                    color: '#ef4444',
                    fontWeight: '700',
                    marginTop: '2px'
                  }}>
                    <AlertTriangle size={14} />
                    <span>¡Aviso: El kit de {currentSelectedModel?.modelo} está en 0! Considera solicitar más en pedidos.</span>
                  </div>
                )}
              </div>
            )}

            {/* Brander Name */}
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: '700', marginBottom: '6px' }}>
                <User size={15} color="var(--primary)" />
                <span>Persona que realizó el brandeo:</span>
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="Nombre del técnico o responsable..."
                value={branderName}
                onChange={(e) => setBranderName(e.target.value)}
                autoFocus
              />
            </div>

            {/* Comments / Notes */}
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: '700', marginBottom: '6px' }}>
                <MessageSquare size={15} color="var(--primary)" />
                <span>Notas adicionales de brandeo (Opcional):</span>
              </label>
              <textarea
                className="form-control"
                rows="2"
                placeholder="Ej: Vinilo nuevo instalado, detalles de arte aprobados..."
                value={comentarios}
                onChange={(e) => setComentarios(e.target.value)}
              />
            </div>

            {/* Info notice */}
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
              padding: '10px 14px',
              borderRadius: '8px',
              backgroundColor: 'rgba(16, 185, 129, 0.1)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              fontSize: '0.8rem',
              color: 'var(--text-main)'
            }}>
              <Check size={18} color="var(--success)" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                Al confirmar, se marcará como <strong>Brandeado</strong>, se <strong>descontará 1 kit de {currentSelectedModel?.modelo || 'brandeo'}</strong> del stock y de inmediato <strong>se quitará el color distintivo en el Gestor de Equipos</strong>.
              </div>
            </div>

          </div>

          {/* Modal Footer */}
          <div className="modal-footer-sticky" style={{
            padding: '12px 18px',
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '10px',
            backgroundColor: 'var(--bg-surface)',
            flexShrink: 0
          }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={onClose}
              disabled={isSubmitting}
              style={{ minHeight: '42px', minWidth: '90px', fontSize: '0.88rem' }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn btn-success"
              disabled={isSubmitting}
              style={{
                minHeight: '42px',
                minWidth: '180px',
                fontSize: '0.88rem',
                fontWeight: '800',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 2px 6px rgba(16, 185, 129, 0.3)'
              }}
            >
              <Check size={16} strokeWidth={3} />
              <span>{isSubmitting ? 'Guardando...' : 'Confirmar Brandeo Realizado'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
