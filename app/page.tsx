'use client'

import { useState } from 'react'
import { supabase } from '../lib/supabase' 
import { useRouter } from 'next/navigation'
import { Lock, Mail, ShieldCheck } from 'lucide-react'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      alert('Acesso Negado: Credenciais inválidas ou erro de rede.')
    } else {
      router.push('/dashboard')
    }
    setLoading(false)
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-slate-900 px-4 overflow-hidden">
      
      {/* Grid Decorativo de Fundo (Visual TechLab) */}
      <div 
        className="absolute inset-0 z-0 opacity-20" 
        style={{ 
          backgroundImage: 'radial-gradient(#3b82f6 1px, transparent 1px)', 
          backgroundSize: '30px 30px' 
        }}
      ></div>

      {/* Cartão de Login */}
      <div className="z-10 w-full max-w-md overflow-hidden rounded-2xl border border-slate-700 bg-slate-800/50 backdrop-blur-xl shadow-2xl">
        
        {/* Cabeçalho do Cartão */}
        <div className="bg-blue-600 p-6 text-center text-white">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-white/20">
            <ShieldCheck size={28} />
          </div>
          <h1 className="text-xl font-bold tracking-widest uppercase">FR_TechLab</h1>
          <p className="text-[10px] font-light uppercase tracking-[0.2em] text-blue-100 opacity-80">
            CensoPrev Intelligence System
          </p>
        </div>

        {/* Formulário */}
        <form onSubmit={handleLogin} className="space-y-6 p-8">
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Credencial de Acesso
            </label>
            <div className="relative text-slate-100">
              <Mail className="absolute left-3 top-3 text-slate-500" size={18} />
              <input 
                type="email" 
                placeholder="nome@frtechlab.com"
                className="w-full rounded-lg border border-slate-600 bg-slate-950 py-2.5 pl-10 pr-4 placeholder-slate-600 transition-all focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-sm"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Chave de Segurança
            </label>
            <div className="relative text-slate-100">
              <Lock className="absolute left-3 top-3 text-slate-500" size={18} />
              <input 
                type="password" 
                placeholder="••••••••"
                className="w-full rounded-lg border border-slate-600 bg-slate-950 py-2.5 pl-10 pr-4 placeholder-slate-600 transition-all focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-sm" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="group w-full rounded-lg bg-blue-600 py-3 text-xs font-bold tracking-widest text-white transition-all hover:bg-blue-500 active:scale-[0.98] disabled:bg-slate-700 disabled:cursor-not-allowed shadow-lg shadow-blue-900/20"
          >
            {loading ? 'PROCESSANDO...' : 'INICIAR SESSÃO'}
          </button>

          <div className="pt-4 border-t border-slate-700/50">
            <p className="text-center text-[9px] text-slate-500 uppercase tracking-tighter">
              &copy; 2026 FR_TechLab | Núcleo de Operações Estratégicas
            </p>
          </div>
        </form>
      </div>

      {/* Detalhe estético inferior */}
      <div className="absolute bottom-4 right-4 text-[10px] text-slate-700 font-mono">
        v1.0.4-stable
      </div>
    </main>
  )
}