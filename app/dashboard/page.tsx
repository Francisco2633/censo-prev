'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useRouter } from 'next/navigation'
import { 
  ShieldCheck, Search, X, Edit3, Users, LogOut,
  UserCheck, UserMinus, Lock, MapPin, Briefcase,
  User, Camera, CheckSquare, Plus, Save, CreditCard, Landmark
} from 'lucide-react'

// MÁSCARAS BÁSICAS
const mCPF = (v: string) => v.replace(/\D/g, '').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})/, '$1-$2').slice(0, 14)
const mCEP = (v: string) => v.replace(/\D/g, '').replace(/(\d{5})(\d)/, '$1-$2').slice(0, 9)

export default function Dashboard() {
  const router = useRouter()
  const [servidores, setServidores] = useState<any[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [abaAtiva, setAbaAtiva] = useState('pessoal')
  const [subAbaPessoal, setSubAbaPessoal] = useState('identificacao')
  
  const [idServidor, setIdServidor] = useState<string | null>(null)
  const [idVinculo, setIdVinculo] = useState<string | null>(null)

  // ESTADOS DO FORMULÁRIO (CONFORME FOTOS)
  const [pessoal, setPessoal] = useState({
    nome_completo: '', sexo: 'Masculino', data_nascimento: '', cpf: '',
    rg: '', orgao_expedidor: '', uf_orgao: 'CE', data_expedicao: '',
    nome_pai: '', nome_mae: '', nome_conjuge: '', cpf_conjuge: '',
    titulo_eleitor: '', zona_titulo: '', secao_titulo: '', uf_titulo: 'CE',
    cert_nascimento: '', cor_raca: '1 - Não Informado', estado_civil: '1 - Solteiro(a)',
    grau_instrucao: '6 - Médio Completo', observacoes: '',
    banco: '', agencia: '', conta: '',
    cep: '', endereco: '', bairro: '', cidade: '', uf: 'CE', celular: '', email: ''
  })

  const [funcional, setFuncional] = useState({
    matricula: '', situacao: 'Ativo', situacao_funcional: 'Em Exercício',
    regime_previdenciario: 'RPPS', tipo_vinculo: 'Efetivo', cargo_vereador: 'Não',
    data_admissao: '', inscricao_rpps: '', entrada_cargo_atual: '',
    data_servico_publico: '', portaria_nomeacao: '', centro_custo: '',
    cargo: '', cbo: '', regime_horario: '40h', periculosidade_insalubridade: 'Não',
    deficiente: 'Não', abono_permanencia: 'Não'
  })

  // BUSCA DADOS NO BANCO
  const fetchDados = async () => {
    const { data, error } = await supabase
      .from('vinculos')
      .select('*, servidores(*)')
      .order('created_at', { ascending: false })
    
    if (data) {
      const formatado = data.map((v: any) => ({
        ...v.servidores,
        ...v,
        p_id: v.servidores.id,
        v_id: v.id
      }))
      setServidores(formatado)
    }
  }

  useEffect(() => { fetchDados() }, [])

  const handleSair = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  const salvarTudo = async (finalizado: boolean) => {
    try {
      // 1. Salvar Pessoa
      const { data: p, error: ep } = await supabase.from('servidores').upsert([{
        id: idServidor || undefined,
        ...pessoal,
        municipio_id: '8114f686-8178-436f-b25c-02688d01199a' // MUDAR PARA O ID REAL DEPOIS
      }]).select().single()
      
      if (ep) throw ep

      // 2. Salvar Vínculo
      const { error: ev } = await supabase.from('vinculos').upsert([{
        id: idVinculo || undefined,
        servidor_id: p.id,
        ...funcional,
        status_censo: finalizado ? 'Realizado' : 'Pendente'
      }])

      if (ev) throw ev

      alert("Dados processados com sucesso!")
      setIsModalOpen(false)
      fetchDados()
    } catch (err: any) {
      alert("Erro ao salvar: " + err.message)
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-4 lg:p-8">
      <div className="max-w-7xl mx-auto">
        
        {/* HEADER COM NÍVEL DE ACESSO E BOTÕES IGUAIS */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-600 rounded-2xl shadow-lg shadow-blue-500/20">
              <ShieldCheck size={32} />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tighter uppercase italic">FR_TECHLAB</h1>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-slate-500 font-bold tracking-widest uppercase">Censo Previdenciário</span>
                <span className="px-2 py-0.5 bg-blue-500/10 border border-blue-500/20 text-blue-500 text-[8px] font-black uppercase rounded">
                  Acesso: Administrador
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3 w-full md:w-auto">
            <button onClick={handleSair} className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-red-400 hover:border-red-400/30 transition-all text-[11px] font-black uppercase tracking-widest">
              <LogOut size={18} /> Sair
            </button>
            <button onClick={() => { setIdServidor(null); setIdVinculo(null); setIsModalOpen(true) }} className="flex-1 md:flex-none bg-emerald-600 hover:bg-emerald-500 px-6 py-3 rounded-xl text-[11px] font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all">
              <Plus size={18} /> Novo Cadastro
            </button>
          </div>
        </header>

        {/* DASHBOARD CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-slate-900 border border-slate-800 p-8 rounded-[2.5rem] shadow-xl">
            <p className="text-[10px] text-slate-500 uppercase font-black mb-2 tracking-widest text-center md:text-left">Servidores Totais</p>
            <p className="text-6xl font-mono font-black text-center md:text-left">{servidores.length}</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-8 rounded-[2.5rem] shadow-xl border-b-4 border-emerald-500">
            <p className="text-[10px] text-emerald-500 uppercase font-black mb-2 tracking-widest text-center md:text-left">Censos Realizados</p>
            <p className="text-6xl font-mono font-black text-emerald-400 text-center md:text-left">{servidores.filter(s=>s.status_censo==='Realizado').length}</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-8 rounded-[2.5rem] shadow-xl border-b-4 border-amber-500">
            <p className="text-[10px] text-amber-500 uppercase font-black mb-2 tracking-widest text-center md:text-left">Pendentes</p>
            <p className="text-6xl font-mono font-black text-amber-400 text-center md:text-left">{servidores.filter(s=>s.status_censo!=='Realizado').length}</p>
          </div>
        </div>

        {/* LISTAGEM PRINCIPAL */}
        <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] overflow-hidden shadow-2xl">
          <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
            <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Registros Recentes</h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" size={14} />
              <input placeholder="BUSCAR CPF OU NOME..." className="bg-slate-950 border border-slate-800 rounded-lg py-2 pl-10 pr-4 text-[10px] font-bold w-64 focus:border-blue-500 outline-none transition-all" />
            </div>
          </div>
          <table className="w-full text-left">
            <thead className="bg-slate-950/50 text-slate-500 text-[10px] font-black uppercase tracking-widest border-b border-slate-800">
              <tr>
                <th className="p-6">Servidor / Cargo</th>
                <th className="p-6">Matrícula</th>
                <th className="p-6">Status Censo</th>
                <th className="p-6 text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {servidores.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-20 text-center text-slate-600 uppercase font-black text-[10px] tracking-[0.3em]">Nenhum registro encontrado no banco</td>
                </tr>
              ) : (
                servidores.map((s, i) => (
                  <tr key={i} className="hover:bg-blue-500/5 transition-colors group">
                    <td className="p-6">
                      <p className="font-bold uppercase text-slate-200 group-hover:text-blue-400 transition-colors">{s.nome_completo}</p>
                      <p className="text-[9px] text-slate-500 font-black uppercase mt-1 tracking-tighter">{s.cargo || 'Não Informado'}</p>
                    </td>
                    <td className="p-6 font-mono text-sm text-slate-400">{s.matricula}</td>
                    <td className="p-6">
                      <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase border ${s.status_censo === 'Realizado' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-amber-500/10 text-amber-500 border-amber-500/20'}`}>
                        {s.status_censo}
                      </span>
                    </td>
                    <td className="p-6 text-center">
                      <button onClick={() => { setIdServidor(s.p_id); setIdVinculo(s.v_id); setPessoal(s); setFuncional(s); setIsModalOpen(true); }} className="p-3 bg-slate-800 rounded-xl hover:bg-blue-600 hover:scale-110 transition-all">
                        <Edit3 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* MODAL SISTEMA DE CENSO */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/95 backdrop-blur-sm flex items-center justify-center p-4 z-[100] animate-in fade-in duration-300">
            <div className="bg-slate-900 border border-slate-700 w-full max-w-6xl rounded-[3rem] overflow-hidden flex flex-col max-h-[90vh] shadow-2xl">
              
              {/* TABS DE NAVEGAÇÃO PRINCIPAL */}
              <div className="flex bg-slate-950 border-b border-slate-800">
                <button onClick={() => setAbaAtiva('pessoal')} className={`p-6 flex-1 text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-3 transition-all ${abaAtiva === 'pessoal' ? 'text-blue-500 border-b-2 border-blue-500 bg-blue-500/5' : 'text-slate-500 hover:text-slate-300'}`}>
                  <User size={16} /> 1. Dados Pessoais
                </button>
                <button onClick={() => setAbaAtiva('funcional')} className={`p-6 flex-1 text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-3 transition-all ${abaAtiva === 'funcional' ? 'text-blue-500 border-b-2 border-blue-500 bg-blue-500/5' : 'text-slate-500 hover:text-slate-300'}`}>
                  <Briefcase size={16} /> 2. Dados Funcionais
                </button>
                <button onClick={() => setAbaAtiva('docs')} className={`p-6 flex-1 text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-3 transition-all ${abaAtiva === 'docs' ? 'text-blue-500 border-b-2 border-blue-500 bg-blue-500/5' : 'text-slate-500 hover:text-slate-300'}`}>
                  <CheckSquare size={16} /> 3. Documentação
                </button>
              </div>

              <div className="p-10 overflow-y-auto flex-1 bg-gradient-to-b from-slate-900 to-slate-950">
                
                {/* ABA 1: PESSOAL COM SUB-ABAS (FOTO 3) */}
                {abaAtiva === 'pessoal' && (
                  <div className="space-y-10 animate-in slide-in-from-bottom-2">
                    <div className="flex gap-2 p-1 bg-slate-950 rounded-xl w-fit border border-slate-800">
                      <button onClick={()=>setSubAbaPessoal('identificacao')} className={`px-6 py-2 rounded-lg text-[9px] font-black uppercase transition-all ${subAbaPessoal==='identificacao'?'bg-blue-600 text-white shadow-lg shadow-blue-600/20':'text-slate-500 hover:text-slate-300'}`}>Identificação</button>
                      <button onClick={()=>setSubAbaPessoal('endereco')} className={`px-6 py-2 rounded-lg text-[9px] font-black uppercase transition-all ${subAbaPessoal==='endereco'?'bg-blue-600 text-white shadow-lg shadow-blue-600/20':'text-slate-500 hover:text-slate-300'}`}>Endereço / Contato</button>
                      <button onClick={()=>setSubAbaPessoal('bancario')} className={`px-6 py-2 rounded-lg text-[9px] font-black uppercase transition-all ${subAbaPessoal==='bancario'?'bg-blue-600 text-white shadow-lg shadow-blue-600/20':'text-slate-500 hover:text-slate-300'}`}>Bancário / Outros</button>
                    </div>

                    {subAbaPessoal === 'identificacao' && (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="md:col-span-2"><label className="label-form">Nome Completo</label><input value={pessoal.nome_completo} onChange={e=>setPessoal({...pessoal, nome_completo: e.target.value})} className="input-form" /></div>
                        <div><label className="label-form">CPF</label><input value={pessoal.cpf} onChange={e=>setPessoal({...pessoal, cpf: mCPF(e.target.value)})} className="input-form font-mono" placeholder="000.000.000-00" /></div>
                        <div><label className="label-form">Sexo</label><select value={pessoal.sexo} onChange={e=>setPessoal({...pessoal, sexo: e.target.value})} className="input-form"><option>Masculino</option><option>Feminino</option></select></div>
                        <div><label className="label-form">Data Nascimento</label><input type="date" value={pessoal.data_nascimento} onChange={e=>setPessoal({...pessoal, data_nascimento: e.target.value})} className="input-form" /></div>
                        <div><label className="label-form">Estado Civil</label><select value={pessoal.estado_civil} onChange={e=>setPessoal({...pessoal, estado_civil: e.target.value})} className="input-form"><option>1 - Solteiro(a)</option><option>2 - Casado(a)</option><option>6 - União Estável</option></select></div>
                        <div><label className="label-form">Nome da Mãe</label><input value={pessoal.nome_mae} onChange={e=>setPessoal({...pessoal, nome_mae: e.target.value})} className="input-form" /></div>
                        <div><label className="label-form">Nome do Pai</label><input value={pessoal.nome_pai} onChange={e=>setPessoal({...pessoal, nome_pai: e.target.value})} className="input-form" /></div>
                        <div><label className="label-form">Raça/Cor</label><select value={pessoal.cor_raca} onChange={e=>setPessoal({...pessoal, cor_raca: e.target.value})} className="input-form"><option>1 - Não Informado</option><option>2 - Branca</option><option>4 - Parda</option></select></div>
                      </div>
                    )}

                    {subAbaPessoal === 'endereco' && (
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                        <div><label className="label-form">CEP</label><input value={pessoal.cep} onChange={e=>setPessoal({...pessoal, cep: mCEP(e.target.value)})} className="input-form font-mono" /></div>
                        <div className="md:col-span-3"><label className="label-form">Endereço Residencial</label><input value={pessoal.endereco} onChange={e=>setPessoal({...pessoal, endereco: e.target.value})} className="input-form" /></div>
                        <div className="md:col-span-2"><label className="label-form">Cidade</label><input value={pessoal.cidade} onChange={e=>setPessoal({...pessoal, cidade: e.target.value})} className="input-form" /></div>
                        <div><label className="label-form">UF</label><input value={pessoal.uf} onChange={e=>setPessoal({...pessoal, uf: e.target.value.toUpperCase()})} className="input-form" maxLength={2} /></div>
                        <div><label className="label-form">Celular</label><input value={pessoal.celular} onChange={e=>setPessoal({...pessoal, celular: e.target.value})} className="input-form font-mono" /></div>
                      </div>
                    )}

                    {subAbaPessoal === 'bancario' && (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="flex items-center gap-3 p-4 bg-blue-500/5 border border-blue-500/10 rounded-2xl md:col-span-3">
                          <Landmark size={24} className="text-blue-500" />
                          <p className="text-[10px] font-black uppercase text-blue-400">Informações Financeiras para Pagamento</p>
                        </div>
                        <div><label className="label-form">Banco</label><input value={pessoal.banco} onChange={e=>setPessoal({...pessoal, banco: e.target.value})} className="input-form" placeholder="Ex: Bradesco" /></div>
                        <div><label className="label-form">Agência</label><input value={pessoal.agencia} onChange={e=>setPessoal({...pessoal, agencia: e.target.value})} className="input-form font-mono" /></div>
                        <div><label className="label-form">Conta Corrente</label><input value={pessoal.conta} onChange={e=>setPessoal({...pessoal, conta: e.target.value})} className="input-form font-mono" /></div>
                      </div>
                    )}
                  </div>
                )}

                {/* ABA 2: FUNCIONAL (FOTO 2) */}
                {abaAtiva === 'funcional' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-in slide-in-from-right-4">
                    <div><label className="label-form">Matrícula</label><input value={funcional.matricula} onChange={e=>setFuncional({...funcional, matricula: e.target.value})} className="input-form font-mono text-blue-400" /></div>
                    <div><label className="label-form">Cargo Atual</label><input value={funcional.cargo} onChange={e=>setFuncional({...funcional, cargo: e.target.value})} className="input-form uppercase" /></div>
                    <div><label className="label-form">Data de Admissão</label><input type="date" value={funcional.data_admissao} onChange={e=>setFuncional({...funcional, data_admissao: e.target.value})} className="input-form" /></div>
                    <div><label className="label-form">Situação Funcional</label><select value={funcional.situacao_funcional} onChange={e=>setFuncional({...funcional, situacao_funcional: e.target.value})} className="input-form"><option>Em Exercício</option><option>Afastado</option><option>Licença</option></select></div>
                    <div><label className="label-form">Portaria Nomeação</label><input value={funcional.portaria_nomeacao} onChange={e=>setFuncional({...funcional, portaria_nomeacao: e.target.value})} className="input-form font-mono" /></div>
                    <div><label className="label-form">Regime Horário</label><select value={funcional.regime_horario} onChange={e=>setFuncional({...funcional, regime_horario: e.target.value})} className="input-form"><option>20h</option><option>40h</option><option>Dedic. Exclusiva</option></select></div>
                  </div>
                )}

                {/* ABA 3: DOCUMENTOS */}
                {abaAtiva === 'docs' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-12 animate-in fade-in">
                    <div className="bg-slate-950 p-12 rounded-[3rem] border border-slate-800 flex flex-col items-center justify-center space-y-6 text-center border-dashed">
                      <div className="p-6 bg-blue-600/10 rounded-full"><Camera size={40} className="text-blue-500" /></div>
                      <h3 className="text-[10px] font-black uppercase text-slate-300 tracking-widest">Prova de Vida Facial</h3>
                      <p className="text-[9px] text-slate-500 uppercase leading-relaxed max-w-[200px]">Obrigatório para servidores ativos e inativos conforme portaria 002/2026</p>
                      <button className="bg-blue-600 hover:bg-blue-500 px-8 py-3 rounded-2xl text-[10px] font-black uppercase shadow-lg shadow-blue-600/20">Iniciar Captura</button>
                    </div>
                    <div className="space-y-4">
                      <p className="text-[10px] font-black uppercase text-slate-500 mb-4 tracking-widest">Checklist de Arquivos</p>
                      {['RG Frente e Verso', 'Comprovante de Endereço', 'Termo de Posse', 'Certidão Casamento/Nasc.'].map(d => (
                        <div key={d} className="flex items-center justify-between p-5 bg-slate-950 rounded-2xl border border-slate-800 group hover:border-blue-500/50 transition-all">
                          <span className="text-[10px] font-bold uppercase text-slate-400 group-hover:text-slate-100">{d}</span>
                          <input type="checkbox" className="w-5 h-5 rounded border-slate-700 bg-slate-800 text-blue-600 focus:ring-0 focus:ring-offset-0" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* FOOTER DO MODAL */}
              <div className="p-8 bg-slate-950 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center gap-6">
                <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-white text-[10px] font-black uppercase tracking-[0.2em] transition-all">Descartar Alterações</button>
                <div className="flex gap-4 w-full md:w-auto">
                  <button onClick={() => salvarTudo(false)} className="flex-1 md:flex-none flex items-center justify-center gap-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all">
                    <Save size={18} /> Salvar Rascunho
                  </button>
                  <button onClick={() => salvarTudo(true)} className="flex-1 md:flex-none flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-500 px-10 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-blue-600/30 transition-all">
                    <UserCheck size={18} /> Finalizar Censo
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <style jsx global>{`
          .input-form {
            width: 100%;
            background-color: #020617;
            border: 1px solid #1e293b;
            border-radius: 1rem;
            padding: 0.875rem 1.25rem;
            font-size: 0.875rem;
            color: #f1f5f9;
            transition: all 0.2s;
            outline: none;
          }
          .input-form:focus {
            border-color: #3b82f6;
            box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
          }
          .label-form {
            display: block;
            font-size: 10px;
            text-transform: uppercase;
            font-weight: 900;
            color: #64748b;
            margin-bottom: 0.5rem;
            letter-spacing: 0.05em;
          }
        `}</style>
      </div>
    </main>
  )
}