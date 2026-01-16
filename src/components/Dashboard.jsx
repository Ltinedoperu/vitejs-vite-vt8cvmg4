import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { LogOut, Search, FileText, User, RefreshCw, Plus, Trash2, Layers, Briefcase, MapPin, Edit, X, Save, MessageCircle, BarChart3, TrendingUp, Users, Shield, Power, Lock, Eye, Download, Share2, ExternalLink, DollarSign, Package, CheckCircle, Calendar, GraduationCap, Zap, PieChart } from 'lucide-react';

const Dashboard = () => {
  const navigate = useNavigate();
  const [view, setView] = useState('ventas'); // 'ventas', 'cursos', 'equipo', 'reportes'
  const [loading, setLoading] = useState(true);
  
  const [ventas, setVentas] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  // Modales
  const [modalVentaOpen, setModalVentaOpen] = useState(false);
  const [editFormVenta, setEditFormVenta] = useState(null);
  const [modalUsuarioOpen, setModalUsuarioOpen] = useState(false);
  const [editFormUsuario, setEditFormUsuario] = useState({ id: null, nombre: '', email: '', password: '', rol: 'promotor', activo: true });
  const [modalFichaOpen, setModalFichaOpen] = useState(false);
  const [fichaSeleccionada, setFichaSeleccionada] = useState(null);
  const [pagosFicha, setPagosFicha] = useState([]);
  const [nuevoPago, setNuevoPago] = useState({ concepto: '', monto: '', fecha_pago: '', medio_pago: 'Planilla', material_entregado: false });
  const [modalImagenOpen, setModalImagenOpen] = useState(false);
  const [imagenPreview, setImagenPreview] = useState({ url: '', tipo: '', datosVenta: null });

  // Nuevo Curso con Tipo
  const [nuevoCurso, setNuevoCurso] = useState({ nivel: 'Inicial', nombre: '', tipo: 'Curso' });
  
  // ESTADÍSTICAS Y REPORTES
  const [stats, setStats] = useState({ hoy: 0, mes: 0, total: 0 });
  const [reportes, setReportes] = useState({ diario: [], semanal: [], mensual: [] });

  useEffect(() => { 
      fetchData(); 
      const handleEsc = (event) => { if (event.key === 'Escape') { setModalVentaOpen(false); setModalUsuarioOpen(false); setModalFichaOpen(false); setModalImagenOpen(false); }};
      window.addEventListener('keydown', handleEsc); return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const { data: u } = await supabase.from('usuarios').select('*').order('rol', { ascending: true }); setUsuarios(u || []);
    const { data: v } = await supabase.from('clientes').select('*').order('created_at', { ascending: false }); setVentas(v || []); 
    calcularEstadisticas(v || []);
    const { data: c } = await supabase.from('cursos').select('*').order('created_at', { ascending: false }); setCursos(c || []);
    setLoading(false);
  };

  const obtenerNombreAsesor = (email, nombreGuardado) => {
    if (nombreGuardado) return nombreGuardado;
    const usuarioEncontrado = usuarios.find(u => u.email === email);
    return usuarioEncontrado ? usuarioEncontrado.nombre : (email?.split('@')[0] || 'Desc.');
  };

  const calcularEstadisticas = (data) => {
    const hoy = new Date().toLocaleDateString();
    const esteMes = new Date().getMonth();
    const esteAno = new Date().getFullYear();
    
    // Filtros de Fechas
    const ventasHoy = data.filter(v => new Date(v.created_at).toLocaleDateString() === hoy);
    const ventasMes = data.filter(v => { const d = new Date(v.created_at); return d.getMonth() === esteMes && d.getFullYear() === esteAno; });
    
    // Lógica Semanal (Últimos 7 días o Semana actual)
    const hoyDate = new Date();
    const inicioSemana = new Date(hoyDate.setDate(hoyDate.getDate() - hoyDate.getDay())); // Domingo
    const ventasSemana = data.filter(v => new Date(v.created_at) >= inicioSemana);

    setStats({ hoy: ventasHoy.length, mes: ventasMes.length, total: data.length });
    setReportes({ diario: ventasHoy, semanal: ventasSemana, mensual: ventasMes });
  };

  const handleLogout = () => { localStorage.clear(); navigate('/'); };

  const abrirModalVenta = (venta) => { setEditFormVenta(venta); setModalVentaOpen(true); };
  
  const guardarVenta = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from('clientes').update({
        nombre: editFormVenta.nombre, dni: editFormVenta.dni, celular: editFormVenta.celular, whatsapp: editFormVenta.whatsapp,
        correo: editFormVenta.correo, institucion: editFormVenta.institucion, ugel: editFormVenta.ugel, 
        condicion_laboral: editFormVenta.condicion_laboral, modalidad_pago: editFormVenta.modalidad_pago, observaciones: editFormVenta.observaciones,
        tipo_registro: editFormVenta.tipo_registro, modalidad_estudio: editFormVenta.modalidad_estudio,
        programa: editFormVenta.programa // ¡AHORA SÍ SE GUARDA EL PROGRAMA!
    }).eq('id', editFormVenta.id);
    if (!error) { alert("Registro actualizado"); setModalVentaOpen(false); fetchData(); } else { alert("Error: " + error.message); }
  };

  const abrirFicha = async (venta) => {
    setFichaSeleccionada(venta); setModalFichaOpen(true);
    const { data } = await supabase.from('historial_pagos').select('*').eq('cliente_id', venta.id).order('fecha_pago', { ascending: true });
    setPagosFicha(data || []);
    setNuevoPago({ concepto: '', monto: '', fecha_pago: new Date().toISOString().split('T')[0], medio_pago: 'Planilla', material_entregado: false });
  };

  const agregarPago = async (e) => {
      e.preventDefault(); if (!nuevoPago.concepto || !nuevoPago.monto) return alert("Faltan datos");
      const { error } = await supabase.from('historial_pagos').insert([{ cliente_id: fichaSeleccionada.id, ...nuevoPago }]);
      if (!error) { const { data } = await supabase.from('historial_pagos').select('*').eq('cliente_id', fichaSeleccionada.id).order('fecha_pago', { ascending: true }); setPagosFicha(data || []); setNuevoPago({ ...nuevoPago, concepto: '', monto: '' }); }
  };
  const toggleMaterial = async (pagoId, estado) => { const { error } = await supabase.from('historial_pagos').update({ material_entregado: !estado }).eq('id', pagoId); if(!error) { setPagosFicha(pagosFicha.map(p => p.id === pagoId ? {...p, material_entregado: !estado} : p)); }};
  const eliminarPago = async (id) => { if(confirm("¿Eliminar pago?")) { await supabase.from('historial_pagos').delete().eq('id', id); setPagosFicha(pagosFicha.filter(p => p.id !== id)); } };

  const abrirVistaImagen = (url, tipo, venta) => { setImagenPreview({ url, tipo, datosVenta: venta }); setModalImagenOpen(true); };
  const descargarImagen = async (url, nombreBase) => { try { const res = await fetch(url); const blob = await res.blob(); const link = document.createElement('a'); link.href = window.URL.createObjectURL(blob); link.download = `ICADE_${nombreBase}_${imagenPreview.tipo}.jpg`; document.body.appendChild(link); link.click(); document.body.removeChild(link); } catch (e) { alert("Error al descargar"); }};
  const compartirWhatsapp = (url) => { window.open(`https://wa.me/?text=${encodeURIComponent(url)}`, '_blank'); };

  const abrirModalUsuario = (u=null) => { setEditFormUsuario(u || { id: null, nombre: '', email: '', password: '', rol: 'promotor', activo: true }); setModalUsuarioOpen(true); };
  const guardarUsuario = async (e) => { e.preventDefault(); if(!editFormUsuario.email) return; if(!editFormUsuario.id) { await supabase.from('usuarios').insert([editFormUsuario]); } else { await supabase.from('usuarios').update(editFormUsuario).eq('id', editFormUsuario.id); } setModalUsuarioOpen(false); fetchData(); };
  const toggleUserStatus = async (u) => { if(u.rol!=='admin' && confirm("¿Cambiar estado?")) { await supabase.from('usuarios').update({activo:!u.activo}).eq('id', u.id); fetchData(); }};
  const openWhatsAppDirect = (n) => { if(n) window.open(`https://wa.me/51${n.replace(/\D/g, '')}`, '_blank'); };
  
  const handleAddCurso = async (e) => { e.preventDefault(); if(nuevoCurso.nombre) { await supabase.from('cursos').insert([nuevoCurso]); setNuevoCurso({...nuevoCurso, nombre:''}); fetchData(); }};
  const handleDelCurso = async (id) => { if(confirm("¿Borrar?")) { await supabase.from('cursos').delete().eq('id', id); fetchData(); }};

  // Helper para sumar dinero en reportes (estimado basado en historial si existiera, pero usaremos conteo simple por ahora)
  // Nota: Para sumar dinero real tendríamos que cruzar con la tabla historial_pagos, aquí mostraremos conteo de registros.

  const filteredVentas = ventas.filter(v => v.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) || v.dni?.includes(searchTerm));

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-200 font-sans pb-20 relative">
      <nav className="bg-[#151e32] border-b border-slate-800 shadow-lg px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4 sticky top-0 z-40">
        <div className="flex items-center gap-3"><div className="w-10 h-10 bg-amber-500 rounded-lg flex items-center justify-center text-[#0B1120] font-bold text-xl -rotate-3">I</div><h1 className="text-xl font-bold text-white">ICADE <span className="text-amber-500">ADMIN</span></h1></div>
        <div className="flex gap-4 overflow-x-auto">
          <div className="flex bg-slate-800 rounded-lg p-1">
             <button onClick={() => setView('ventas')} className={`px-4 py-1.5 rounded-md text-sm font-bold whitespace-nowrap ${view === 'ventas' ? 'bg-amber-500 text-[#0B1120]' : 'text-slate-400'}`}>Registros</button>
             <button onClick={() => setView('reportes')} className={`px-4 py-1.5 rounded-md text-sm font-bold whitespace-nowrap ${view === 'reportes' ? 'bg-amber-500 text-[#0B1120]' : 'text-slate-400'}`}>Reportes</button>
             <button onClick={() => setView('cursos')} className={`px-4 py-1.5 rounded-md text-sm font-bold whitespace-nowrap ${view === 'cursos' ? 'bg-amber-500 text-[#0B1120]' : 'text-slate-400'}`}>Cursos</button>
             <button onClick={() => setView('equipo')} className={`px-4 py-1.5 rounded-md text-sm font-bold whitespace-nowrap ${view === 'equipo' ? 'bg-amber-500 text-[#0B1120]' : 'text-slate-400'}`}>Equipo</button>
          </div>
          <button onClick={handleLogout} className="p-2 bg-slate-800 rounded-lg text-rose-400 border border-slate-700"><LogOut size={20} /></button>
        </div>
      </nav>

      <main className="max-w-[98%] mx-auto p-4 md:p-6">
        
        {/* --- VISTA VENTAS --- */}
        {view === 'ventas' && (
            <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                <div className="bg-[#151e32] p-5 rounded-2xl border border-slate-800 flex items-center gap-4"><div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-500"><TrendingUp size={24} /></div><div><p className="text-slate-400 text-sm">Hoy</p><h3 className="text-2xl font-bold text-white">{stats.hoy}</h3></div></div>
                <div className="bg-[#151e32] p-5 rounded-2xl border border-slate-800 flex items-center gap-4"><div className="p-3 bg-blue-500/10 rounded-xl text-blue-500"><BarChart3 size={24} /></div><div><p className="text-slate-400 text-sm">Mes</p><h3 className="text-2xl font-bold text-white">{stats.mes}</h3></div></div>
                <div className="bg-[#151e32] p-5 rounded-2xl border border-slate-800 flex items-center gap-4"><div className="p-3 bg-amber-500/10 rounded-xl text-amber-500"><Users size={24} /></div><div><p className="text-slate-400 text-sm">Total</p><h3 className="text-2xl font-bold text-white">{stats.total}</h3></div></div>
            </div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white">Base de Datos</h2>
                <div className="flex gap-2"><div className="relative"><Search className="absolute left-3 top-2.5 text-slate-500" size={18}/><input type="text" placeholder="Buscar..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="bg-[#151e32] border border-slate-700 rounded-xl py-2 px-4 pl-10 text-white outline-none w-64"/></div><button onClick={fetchData} className="p-2 bg-amber-600 rounded-xl text-[#0B1120]"><RefreshCw size={20}/></button></div>
            </div>
            <div className="bg-[#151e32] rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-[#0f1623] text-amber-500 uppercase font-bold text-xs"><tr><th>Acción</th><th>Asesor</th><th>Participante</th><th>Laboral</th><th>Pago</th><th>Programa</th><th>Docs</th></tr></thead>
                        <tbody className="divide-y divide-slate-800">
                            {loading ? <tr><td colSpan="7" className="p-8 text-center text-slate-500">Cargando...</td></tr> : filteredVentas.map((venta) => (
                                <tr key={venta.id} className="hover:bg-[#1a253a]">
                                    <td className="px-6 py-4"><button onClick={() => abrirModalVenta(venta)} className="p-2 bg-slate-800 text-amber-500 rounded border border-slate-700 hover:bg-amber-500 hover:text-black"><Edit size={16}/></button></td>
                                    <td className="px-6 py-4"><div className="flex flex-col"><span className="text-white font-mono">{new Date(venta.created_at).toLocaleDateString()}</span><span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded w-fit mt-1 uppercase">{obtenerNombreAsesor(venta.promotor_email, venta.promotor_nombre)}</span></div></td>
                                    <td className="px-6 py-4 cursor-pointer group" onClick={() => abrirFicha(venta)}><div className="font-bold text-white group-hover:text-amber-500 transition-colors flex items-center gap-2">{venta.nombre} <ExternalLink size={14} className="opacity-0 group-hover:opacity-100"/></div><div className="text-xs text-slate-400">{venta.dni}</div></td>
                                    <td className="px-6 py-4"><div className="text-slate-200">{venta.condicion_laboral}</div><div className="text-xs text-slate-500">{venta.institucion}</div></td>
                                    <td className="px-6 py-4"><span className="px-2 py-1 rounded text-xs font-bold border bg-blue-500/10 text-blue-500 border-blue-500/20">{venta.modalidad_pago}</span></td>
                                    <td className="px-6 py-4 text-xs text-slate-400 max-w-xs">
                                        <div className="text-amber-500 font-bold mb-1">{venta.tipo_registro}</div>
                                        {venta.modalidad_estudio === 'Acelerada' && <span className="bg-purple-500/20 text-purple-400 px-1 rounded border border-purple-500/30 text-[10px] mr-1">Acelerada</span>}
                                        <span className="truncate block">{venta.programa}</span>
                                    </td>
                                    <td className="px-6 py-4 text-center flex justify-center gap-2">{venta.foto_dni_url ? <button onClick={() => abrirVistaImagen(venta.foto_dni_url, 'DNI', venta)} className="p-2 bg-slate-800 text-blue-400 rounded hover:bg-blue-900 border border-slate-700"><User size={16}/></button> : <span className="p-2 opacity-20"><User size={16}/></span>}{venta.foto_contrato_url ? <button onClick={() => abrirVistaImagen(venta.foto_contrato_url, 'Contrato', venta)} className="p-2 bg-slate-800 text-amber-500 rounded hover:bg-amber-900 border border-slate-700"><FileText size={16}/></button> : <span className="p-2 opacity-20"><FileText size={16}/></span>}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            </>
        )}

        {/* --- VISTA REPORTES (NUEVA) --- */}
        {view === 'reportes' && (
            <div className="space-y-8 animate-fadeIn">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2"><PieChart className="text-amber-500"/> Reportes de Gestión</h2>
                
                {/* 1. Reporte Diario */}
                <div className="bg-[#151e32] rounded-2xl border border-slate-800 overflow-hidden">
                    <div className="p-4 border-b border-slate-800 bg-[#0f1623] flex justify-between">
                        <h3 className="text-emerald-400 font-bold flex items-center gap-2"><TrendingUp size={18}/> Ventas de Hoy ({reportes.diario.length})</h3>
                        <span className="text-xs text-slate-500">{new Date().toLocaleDateString()}</span>
                    </div>
                    <div className="p-4 overflow-x-auto">
                        {reportes.diario.length === 0 ? <p className="text-slate-500 text-sm text-center">No hay ventas hoy.</p> : 
                        <table className="w-full text-sm text-left"><thead className="text-slate-500 text-xs uppercase"><tr><th>Hora</th><th>Participante</th><th>Asesor</th><th>Monto Est.</th></tr></thead>
                        <tbody className="divide-y divide-slate-800 text-slate-300">{reportes.diario.map(v => (<tr key={v.id}><td className="py-2">{new Date(v.created_at).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</td><td>{v.nombre}</td><td>{obtenerNombreAsesor(v.promotor_email, v.promotor_nombre)}</td><td className="text-emerald-500 font-bold">{v.modalidad_pago}</td></tr>))}</tbody></table>}
                    </div>
                </div>

                {/* 2. Reporte Semanal */}
                <div className="bg-[#151e32] rounded-2xl border border-slate-800 overflow-hidden">
                    <div className="p-4 border-b border-slate-800 bg-[#0f1623]"><h3 className="text-blue-400 font-bold flex items-center gap-2"><Calendar size={18}/> Esta Semana ({reportes.semanal.length})</h3></div>
                    <div className="p-4 overflow-x-auto">
                        {reportes.semanal.length === 0 ? <p className="text-slate-500 text-sm text-center">Sin datos.</p> : 
                        <table className="w-full text-sm text-left"><thead className="text-slate-500 text-xs uppercase"><tr><th>Fecha</th><th>Participante</th><th>Programa</th><th>Asesor</th></tr></thead>
                        <tbody className="divide-y divide-slate-800 text-slate-300">{reportes.semanal.map(v => (<tr key={v.id}><td className="py-2">{new Date(v.created_at).toLocaleDateString()}</td><td>{v.nombre}</td><td className="text-xs">{v.programa?.substring(0,30)}...</td><td>{obtenerNombreAsesor(v.promotor_email, v.promotor_nombre)}</td></tr>))}</tbody></table>}
                    </div>
                </div>

                {/* 3. Reporte Mensual */}
                <div className="bg-[#151e32] rounded-2xl border border-slate-800 overflow-hidden">
                    <div className="p-4 border-b border-slate-800 bg-[#0f1623]"><h3 className="text-amber-400 font-bold flex items-center gap-2"><BarChart3 size={18}/> Este Mes ({reportes.mensual.length})</h3></div>
                    <div className="p-4 overflow-x-auto">
                        {reportes.mensual.length === 0 ? <p className="text-slate-500 text-sm text-center">Sin datos.</p> : 
                        <table className="w-full text-sm text-left"><thead className="text-slate-500 text-xs uppercase"><tr><th>Fecha</th><th>Participante</th><th>DNI</th><th>Asesor</th></tr></thead>
                        <tbody className="divide-y divide-slate-800 text-slate-300">{reportes.mensual.map(v => (<tr key={v.id}><td className="py-2">{new Date(v.created_at).toLocaleDateString()}</td><td>{v.nombre}</td><td>{v.dni}</td><td>{obtenerNombreAsesor(v.promotor_email, v.promotor_nombre)}</td></tr>))}</tbody></table>}
                    </div>
                </div>
            </div>
        )}

        {view === 'equipo' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="bg-[#151e32] p-6 rounded-2xl border border-slate-800 h-fit">
                    <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2"><Shield className="text-amber-500" /> Gestión de Equipo</h3>
                    <button onClick={() => abrirModalUsuario()} className="bg-amber-600 hover:bg-amber-500 text-[#0B1120] font-bold py-2 px-4 rounded-xl flex items-center gap-2 w-full justify-center"><Plus size={20} /> Nuevo Usuario</button>
                </div>
                <div className="lg:col-span-2 space-y-4">
                    {usuarios.map(u => (
                        <div key={u.id} className={`p-5 rounded-2xl border flex justify-between items-center ${!u.activo ? 'bg-slate-900/50 opacity-60' : 'bg-[#151e32] border-slate-800'}`}>
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-full bg-slate-700 flex items-center justify-center font-bold text-white">{u.nombre?.charAt(0).toUpperCase()}</div>
                                <div><h4 className="font-bold text-white">{u.nombre}</h4><p className="text-sm text-slate-400">{u.email}</p></div>
                            </div>
                            <div className="flex gap-2"><button onClick={() => abrirModalUsuario(u)} className="p-2 hover:bg-slate-700 rounded text-amber-500"><Edit size={16}/></button>{u.rol!=='admin'&&<button onClick={()=>toggleUserStatus(u)} className="p-2 hover:bg-slate-700 rounded text-rose-500"><Power size={16}/></button>}</div>
                        </div>
                    ))}
                </div>
            </div>
        )}

        {view === 'cursos' && (
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="bg-[#151e32] p-6 rounded-2xl border border-slate-800 h-fit">
                    <h3 className="text-xl font-bold text-white mb-4"><Plus className="inline mr-2 text-amber-500"/> Nuevo Curso</h3>
                    <form onSubmit={handleAddCurso} className="space-y-4">
                        <select className="w-full bg-[#0B1120] border border-slate-700 rounded-xl p-3 text-white" value={nuevoCurso.tipo} onChange={e=>setNuevoCurso({...nuevoCurso, tipo:e.target.value})}><option>Curso</option><option>Diplomado</option><option>Especialización</option></select>
                        <select className="w-full bg-[#0B1120] border border-slate-700 rounded-xl p-3 text-white" value={nuevoCurso.nivel} onChange={e=>setNuevoCurso({...nuevoCurso, nivel:e.target.value})}><option>Inicial</option><option>Primaria</option><option>Secundaria</option></select>
                        <input className="w-full bg-[#0B1120] border border-slate-700 rounded-xl p-3 text-white" placeholder="Nombre del curso" value={nuevoCurso.nombre} onChange={e=>setNuevoCurso({...nuevoCurso, nombre:e.target.value})}/>
                        <button className="w-full bg-amber-600 p-3 rounded-xl font-bold text-black">Guardar</button>
                    </form>
                </div>
                <div className="lg:col-span-2 space-y-2">{cursos.map(c=><div key={c.id} className="bg-[#151e32] p-4 rounded-xl border border-slate-800 flex justify-between"><div><span className="text-xs text-amber-500 block uppercase font-bold">{c.tipo}</span><span className="text-white">{c.nombre}</span></div><button onClick={()=>handleDelCurso(c.id)} className="text-rose-500"><Trash2 size={18}/></button></div>)}</div>
             </div>
        )}
      </main>

      {/* --- MODALES --- */}
      
      {/* 1. EDITAR VENTA COMPLETO */}
      {modalVentaOpen && editFormVenta && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setModalVentaOpen(false)}></div>
            <div className="bg-[#151e32] w-full max-w-2xl rounded-3xl border border-slate-700 shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto z-10">
                <button onClick={() => setModalVentaOpen(false)} className="absolute top-4 right-4 p-2 bg-slate-800 rounded-full text-white hover:bg-rose-600 transition-colors z-20"><X size={20}/></button>
                <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2 mt-2"><Edit className="text-amber-500"/> Editar Registro</h3>
                <form onSubmit={guardarVenta} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-xs text-slate-400 ml-1">Nombre</label><input className="w-full bg-[#0B1120] border border-slate-700 rounded-xl p-3 text-white" value={editFormVenta.nombre} onChange={e=>setEditFormVenta({...editFormVenta, nombre:e.target.value})}/></div>
                        <div><label className="text-xs text-slate-400 ml-1">DNI</label><input className="w-full bg-[#0B1120] border border-slate-700 rounded-xl p-3 text-white" value={editFormVenta.dni} onChange={e=>setEditFormVenta({...editFormVenta, dni:e.target.value})}/></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-xs text-slate-400 ml-1">Tipo</label><select className="w-full bg-[#0B1120] border border-slate-700 rounded-xl p-3 text-white" value={editFormVenta.tipo_registro} onChange={e=>setEditFormVenta({...editFormVenta, tipo_registro:e.target.value})}><option>Diplomado</option><option>Especialización</option><option>Curso</option></select></div>
                        <div><label className="text-xs text-slate-400 ml-1">Modalidad</label><select className="w-full bg-[#0B1120] border border-slate-700 rounded-xl p-3 text-white" value={editFormVenta.modalidad_estudio} onChange={e=>setEditFormVenta({...editFormVenta, modalidad_estudio:e.target.value})}><option>Programa Completo</option><option>Acelerada</option></select></div>
                    </div>
                    
                    {/* CAMPO DE PROGRAMA (CURSOS) AGREGADO AQUÍ */}
                    <div><label className="text-xs text-slate-400 ml-1">Cursos Inscritos (Programa)</label><textarea className="w-full bg-[#0B1120] border border-slate-700 rounded-xl p-3 text-white h-20 text-sm font-mono" value={editFormVenta.programa || ''} onChange={e=>setEditFormVenta({...editFormVenta, programa:e.target.value})}/></div>

                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-xs text-slate-400 ml-1">Celular</label><input className="w-full bg-[#0B1120] border border-slate-700 rounded-xl p-3 text-white" value={editFormVenta.celular} onChange={e=>setEditFormVenta({...editFormVenta, celular:e.target.value})}/></div>
                        <div><label className="text-xs text-slate-400 ml-1">WhatsApp</label><input className="w-full bg-[#0B1120] border border-slate-700 rounded-xl p-3 text-white" value={editFormVenta.whatsapp} onChange={e=>setEditFormVenta({...editFormVenta, whatsapp:e.target.value})}/></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-xs text-slate-400 ml-1">Institución</label><input className="w-full bg-[#0B1120] border border-slate-700 rounded-xl p-3 text-white" value={editFormVenta.institucion} onChange={e=>setEditFormVenta({...editFormVenta, institucion:e.target.value})}/></div>
                        <div><label className="text-xs text-slate-400 ml-1">UGEL</label><input className="w-full bg-[#0B1120] border border-slate-700 rounded-xl p-3 text-white" value={editFormVenta.ugel} onChange={e=>setEditFormVenta({...editFormVenta, ugel:e.target.value})}/></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-xs text-slate-400 ml-1">Condición</label><select className="w-full bg-[#0B1120] border border-slate-700 rounded-xl p-3 text-white" value={editFormVenta.condicion_laboral} onChange={e=>setEditFormVenta({...editFormVenta, condicion_laboral:e.target.value})}><option>Nombrado</option><option>Contratado</option><option>Sin Vínculo</option></select></div>
                        <div><label className="text-xs text-slate-400 ml-1">Pago</label><select className="w-full bg-[#0B1120] border border-slate-700 rounded-xl p-3 text-white" value={editFormVenta.modalidad_pago} onChange={e=>setEditFormVenta({...editFormVenta, modalidad_pago:e.target.value})}><option>Contado</option><option>Pago a Cuenta</option><option>Descuento por Planilla</option></select></div>
                    </div>
                    <div><label className="text-xs text-slate-400 ml-1">Observaciones</label><textarea className="w-full bg-[#0B1120] border border-slate-700 rounded-xl p-3 text-white h-24" value={editFormVenta.observaciones || ''} onChange={e=>setEditFormVenta({...editFormVenta, observaciones:e.target.value})}/></div>
                    <button type="submit" className="w-full bg-amber-600 hover:bg-amber-500 text-[#0B1120] font-bold py-3 rounded-xl">Guardar Cambios</button>
                </form>
            </div>
        </div>
      )}

      {/* 2. MODAL USUARIO */}
      {modalUsuarioOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setModalUsuarioOpen(false)}></div>
            <div className="bg-[#151e32] w-full max-w-md rounded-3xl border border-slate-700 p-6 relative z-10">
                <button onClick={() => setModalUsuarioOpen(false)} className="absolute top-4 right-4 p-2 bg-slate-800 rounded-full text-white"><X size={20}/></button>
                <h3 className="text-white font-bold text-xl mb-4">Usuario</h3>
                <form onSubmit={guardarUsuario} className="space-y-4">
                    <input className="w-full bg-[#0B1120] border border-slate-700 p-3 rounded text-white" placeholder="Nombre" value={editFormUsuario.nombre} onChange={e=>setEditFormUsuario({...editFormUsuario, nombre:e.target.value})}/>
                    <input className="w-full bg-[#0B1120] border border-slate-700 p-3 rounded text-white" placeholder="Email" value={editFormUsuario.email} onChange={e=>setEditFormUsuario({...editFormUsuario, email:e.target.value})}/>
                    <input className="w-full bg-[#0B1120] border border-slate-700 p-3 rounded text-white" placeholder="Password" value={editFormUsuario.password} onChange={e=>setEditFormUsuario({...editFormUsuario, password:e.target.value})}/>
                    <button className="w-full bg-emerald-600 p-3 rounded font-bold text-white">Guardar</button>
                </form>
            </div>
        </div>
      )}

      {/* 3. MODAL FICHA COMPLETA (DISEÑO ORIGINAL) */}
      {modalFichaOpen && fichaSeleccionada && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/90 backdrop-blur-sm" onClick={() => setModalFichaOpen(false)}></div>
            <div className="bg-[#151e32] w-full max-w-5xl rounded-3xl border border-slate-700 shadow-2xl relative my-8 overflow-y-auto max-h-[95vh] z-10 flex flex-col">
                <div className="flex justify-between items-center p-6 border-b border-slate-800 bg-[#0f1623] rounded-t-3xl sticky top-0 z-20">
                    <div>
                        <h2 className="text-2xl font-bold text-white flex items-center gap-2"><GraduationCap className="text-amber-500"/> {fichaSeleccionada.tipo_registro}: {fichaSeleccionada.nombre}</h2>
                        <p className="text-slate-400 text-sm flex gap-2"><span>{fichaSeleccionada.dni}</span> • <span className="text-emerald-400 font-bold">{fichaSeleccionada.modalidad_estudio}</span></p>
                    </div>
                    <button onClick={() => setModalFichaOpen(false)} className="p-2 bg-slate-800 rounded-full text-white hover:bg-rose-600 transition-colors"><X size={24}/></button>
                </div>
                
                <div className="p-8 space-y-8 overflow-y-auto">
                    {/* SECCIÓN DETALLADA */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div><label className="text-xs text-slate-500 font-bold block mb-1">Nombre Completo</label><p className="text-white text-lg">{fichaSeleccionada.nombre}</p></div>
                        <div><label className="text-xs text-slate-500 font-bold block mb-1">DNI</label><p className="text-white font-mono text-lg">{fichaSeleccionada.dni}</p></div>
                        <div><label className="text-xs text-slate-500 font-bold block mb-1">Apellidos</label><p className="text-slate-300">{fichaSeleccionada.apellido_paterno} {fichaSeleccionada.apellido_materno}</p></div>
                        <div><label className="text-xs text-slate-500 font-bold block mb-1">Celular / WA</label><p className="text-slate-300">{fichaSeleccionada.celular} {fichaSeleccionada.whatsapp ? `/ ${fichaSeleccionada.whatsapp}` : ''}</p></div>
                        <div><label className="text-xs text-slate-500 font-bold block mb-1">Correo</label><p className="text-slate-300 break-all">{fichaSeleccionada.correo || '-'}</p></div>
                        <div><label className="text-xs text-slate-500 font-bold block mb-1">Dirección</label><p className="text-slate-300">{fichaSeleccionada.direccion || '-'}</p></div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-slate-800">
                        <div>
                            <h3 className="text-lg font-bold text-amber-500 mb-4 pb-2">Información Laboral</h3>
                            <div className="space-y-4">
                                <div className="flex justify-between"><span className="text-slate-500">Nivel:</span><span className="text-white font-bold">{fichaSeleccionada.nivel}</span></div>
                                <div className="flex justify-between"><span className="text-slate-500">Condición:</span><span className="text-white">{fichaSeleccionada.condicion_laboral}</span></div>
                                <div><span className="text-slate-500 block mb-1">Institución Educativa (IE):</span><p className="text-white bg-slate-800 p-3 rounded border border-slate-700">{fichaSeleccionada.institucion || 'Sin IE'}</p></div>
                                <div><span className="text-slate-500 block mb-1">UGEL / DRE:</span><p className="text-white bg-slate-800 p-3 rounded border border-slate-700">{fichaSeleccionada.ugel || '-'}</p></div>
                            </div>
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-amber-500 mb-4 pb-2">Programa y Pago</h3>
                            <div className="space-y-4">
                                <div><span className="text-slate-500 block mb-1">Modalidad de Pago:</span><span className={`px-3 py-1 rounded-full text-sm font-bold border ${fichaSeleccionada.modalidad_pago === 'Contado' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-blue-500/10 text-blue-500 border-blue-500/20'}`}>{fichaSeleccionada.modalidad_pago}</span></div>
                                <div><span className="text-slate-500 block mb-1">Cursos Inscritos:</span><div className="flex flex-wrap gap-2 mt-2">{fichaSeleccionada.programa?.split(', ').map((p,i)=><span key={i} className="bg-slate-800 text-slate-200 px-3 py-1.5 rounded-lg text-sm border border-slate-700">{p}</span>)}</div></div>
                                {fichaSeleccionada.observaciones && <div><span className="text-slate-500 block mb-1">Observaciones:</span><p className="text-slate-300 italic bg-slate-800/50 p-3 rounded border border-slate-700/50">"{fichaSeleccionada.observaciones}"</p></div>}
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6 pt-4 border-t border-slate-800">
                        {fichaSeleccionada.foto_dni_url ? <div className="cursor-pointer border border-slate-700 p-4 rounded-xl hover:border-blue-500 bg-[#0B1120]" onClick={()=>abrirVistaImagen(fichaSeleccionada.foto_dni_url, 'DNI', fichaSeleccionada)}><p className="text-blue-400 font-bold mb-2 flex gap-2"><User/> Ver DNI</p><div className="h-20 bg-slate-800 rounded overflow-hidden"><img src={fichaSeleccionada.foto_dni_url} className="w-full h-full object-cover"/></div></div> : <div className="p-4 text-slate-500 border border-slate-800 rounded">Sin DNI</div>}
                        {fichaSeleccionada.foto_contrato_url ? <div className="cursor-pointer border border-slate-700 p-4 rounded-xl hover:border-amber-500 bg-[#0B1120]" onClick={()=>abrirVistaImagen(fichaSeleccionada.foto_contrato_url, 'Contrato', fichaSeleccionada)}><p className="text-amber-400 font-bold mb-2 flex gap-2"><FileText/> Ver Contrato</p><div className="h-20 bg-slate-800 rounded overflow-hidden"><img src={fichaSeleccionada.foto_contrato_url} className="w-full h-full object-cover"/></div></div> : <div className="p-4 text-slate-500 border border-slate-800 rounded">Sin Contrato</div>}
                    </div>

                    {/* CONTROL DE PAGOS */}
                    <div className="space-y-4 pt-6 border-t border-emerald-900/50">
                        <div className="flex justify-between items-end pb-2"><h3 className="text-xl font-bold text-white flex items-center gap-2"><DollarSign className="text-emerald-500"/> Control de Pagos</h3><span className="text-xl font-bold text-emerald-400">S/ {pagosFicha.reduce((acc, curr) => acc + (parseFloat(curr.monto) || 0), 0).toFixed(2)}</span></div>
                        <form onSubmit={agregarPago} className="grid grid-cols-1 md:grid-cols-5 gap-3 bg-emerald-900/10 p-4 rounded-xl border border-emerald-500/20">
                            <div className="md:col-span-2"><input placeholder="Concepto" className="w-full bg-[#0B1120] border border-slate-700 rounded-lg p-2 text-white text-sm" value={nuevoPago.concepto} onChange={e=>setNuevoPago({...nuevoPago, concepto:e.target.value})} required/></div>
                            <div><input type="number" placeholder="Monto" className="w-full bg-[#0B1120] border border-slate-700 rounded-lg p-2 text-white text-sm" value={nuevoPago.monto} onChange={e=>setNuevoPago({...nuevoPago, monto:e.target.value})} required/></div>
                            <div><input type="date" className="w-full bg-[#0B1120] border border-slate-700 rounded-lg p-2 text-white text-sm" value={nuevoPago.fecha_pago} onChange={e=>setNuevoPago({...nuevoPago, fecha_pago:e.target.value})} required/></div>
                            <button className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 rounded-lg text-sm flex justify-center gap-2"><Plus size={16}/> Registrar</button>
                        </form>
                        <div className="overflow-hidden rounded-xl border border-slate-700">
                            <table className="w-full text-sm text-left"><thead className="bg-[#0f1623] text-slate-400 uppercase text-xs font-bold"><tr><th className="px-4 py-3">Fecha</th><th className="px-4 py-3">Concepto</th><th className="px-4 py-3 text-right">Monto</th><th className="px-4 py-3 text-center">Material</th><th className="px-4 py-3 text-center">Acción</th></tr></thead>
                                <tbody className="divide-y divide-slate-800 bg-[#151e32]">{pagosFicha.map((pago) => (<tr key={pago.id} className="hover:bg-[#1a253a]"><td className="px-4 py-3 text-slate-300 font-mono text-xs">{pago.fecha_pago}</td><td className="px-4 py-3 font-bold text-white">{pago.concepto}</td><td className="px-4 py-3 text-right font-mono text-emerald-400">S/ {parseFloat(pago.monto).toFixed(2)}</td><td className="px-4 py-3 text-center"><button onClick={() => toggleMaterial(pago.id, pago.material_entregado)} className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold transition-all mx-auto ${pago.material_entregado ? 'bg-amber-500/10 text-amber-500 border border-amber-500/30' : 'bg-slate-700 text-slate-400 opacity-50 hover:opacity-100'}`}>{pago.material_entregado ? <CheckCircle size={14}/> : <Package size={14}/>}{pago.material_entregado ? 'Entregado' : 'Pendiente'}</button></td><td className="px-4 py-3 text-center"><button onClick={() => eliminarPago(pago.id)} className="text-rose-500 hover:bg-rose-900/20 p-1.5 rounded"><Trash2 size={16}/></button></td></tr>))}</tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      )}

      {/* 4. VISOR IMAGEN */}
      {modalImagenOpen && imagenPreview.url && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/95" onClick={() => setModalImagenOpen(false)}></div>
            <div className="relative w-full max-w-3xl h-[80vh] flex items-center justify-center z-20"><img src={imagenPreview.url} className="max-w-full max-h-full object-contain shadow-2xl"/></div>
            <div className="flex gap-4 mt-4 z-20"><button onClick={() => compartirWhatsapp(imagenPreview.url)} className="bg-[#25D366] text-white px-6 py-2 rounded-full font-bold flex gap-2 items-center"><Share2 size={18}/> Enviar</button><button onClick={() => descargarImagen(imagenPreview.url, 'Doc')} className="bg-amber-500 text-black px-6 py-2 rounded-full font-bold flex gap-2 items-center"><Download size={18}/> Descargar</button><button onClick={() => setModalImagenOpen(false)} className="bg-slate-700 text-white px-6 py-2 rounded-full font-bold flex gap-2 items-center"><X size={18}/> Cerrar</button></div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;