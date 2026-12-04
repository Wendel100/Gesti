import { useEffect, useMemo, useState, type FormEvent } from 'react'
import './App.css'

type Secao = 'emprestimos' | 'equipamentos' | 'usuarios'

type Usuario = {
  id: number
  nome: string
  email: string
  setor: string
  ativo: boolean
}

type Equipamento = {
  id: number
  patrimonio: string
  tipo: string
  modelo: string
  emManutencao: boolean
}

type Emprestimo = {
  id: number
  usuarioId: number
  equipamentoId: number | null
  descricao: string
  saida: string
  previsao: string
  devolvidoEm: string | null
}

type FiltroEmprestimo = 'abertos' | 'devolvidos' | 'todos'

const SECOES: { id: Secao; rotulo: string; dica: string }[] = [
  { id: 'emprestimos', rotulo: 'Empréstimos', dica: 'Quem está com o quê' },
  { id: 'equipamentos', rotulo: 'Equipamentos de TI', dica: 'Patrimônio e disponibilidade' },
  { id: 'usuarios', rotulo: 'Usuários', dica: 'Quem pode pegar itens emprestados' },
]

const TIPOS_EQUIPAMENTO = ['Notebook', 'Desktop', 'Monitor', 'Celular', 'Tablet', 'Outro']

const hoje = () => new Date().toISOString().slice(0, 10)
const formataData = (iso: string) => iso.split('-').reverse().join('/')

let contador = 100
const novoId = () => ++contador

const usuariosIniciais: Usuario[] = [
  { id: 1, nome: 'Ana Souza', email: 'ana.souza@empresa.com', setor: 'Financeiro', ativo: true },
  { id: 2, nome: 'Carlos Lima', email: 'carlos.lima@empresa.com', setor: 'Comercial', ativo: true },
  { id: 3, nome: 'Juliana Reis', email: 'juliana.reis@empresa.com', setor: 'RH', ativo: false },
]

const equipamentosIniciais: Equipamento[] = [
  { id: 1, patrimonio: 'TI-0001', tipo: 'Notebook', modelo: 'Dell Latitude 5420', emManutencao: false },
  { id: 2, patrimonio: 'TI-0002', tipo: 'Monitor', modelo: 'LG 24MK600', emManutencao: false },
  { id: 3, patrimonio: 'TI-0003', tipo: 'Celular', modelo: 'Motorola G54', emManutencao: true },
  { id: 4, patrimonio: 'TI-0004', tipo: 'Tablet', modelo: 'Samsung Tab A8', emManutencao: false },
]

const emprestimosIniciais: Emprestimo[] = [
  {
    id: 1,
    usuarioId: 1,
    equipamentoId: 1,
    descricao: '',
    saida: '2026-11-20',
    previsao: '2026-12-01',
    devolvidoEm: null,
  },
  {
    id: 2,
    usuarioId: 2,
    equipamentoId: null,
    descricao: 'Cabo HDMI e adaptador USB-C',
    saida: '2026-11-28',
    previsao: '2026-12-10',
    devolvidoEm: null,
  },
  {
    id: 3,
    usuarioId: 2,
    equipamentoId: 2,
    descricao: '',
    saida: '2026-11-01',
    previsao: '2026-11-10',
    devolvidoEm: '2026-11-10',
  },
]

export default function App() {
  const [secao, setSecao] = useState<Secao>('emprestimos')
  const [menuAberto, setMenuAberto] = useState(false)
  const [usuarios, setUsuarios] = useState(usuariosIniciais)
  const [equipamentos, setEquipamentos] = useState(equipamentosIniciais)
  const [emprestimos, setEmprestimos] = useState(emprestimosIniciais)

  useEffect(() => {
    const fecharComEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuAberto(false)
    }
    window.addEventListener('keydown', fecharComEsc)
    return () => window.removeEventListener('keydown', fecharComEsc)
  }, [])

  const emprestadoIds = useMemo(
    () =>
      new Set(
        emprestimos.flatMap((e) =>
          !e.devolvidoEm && e.equipamentoId !== null ? [e.equipamentoId] : [],
        ),
      ),
    [emprestimos],
  )

  const contagens: Record<Secao, number> = {
    emprestimos: emprestimos.filter((e) => !e.devolvidoEm).length,
    equipamentos: equipamentos.length,
    usuarios: usuarios.length,
  }

  const secaoAtual = SECOES.find((s) => s.id === secao)!

  function irPara(id: Secao) {
    setSecao(id)
    setMenuAberto(false)
  }

  return (
    <div className="app">
      <header className="topbar">
        <button
          type="button"
          className={`menu-btn ${menuAberto ? 'aberto' : ''}`}
          aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={menuAberto}
          aria-controls="menu-principal"
          onClick={() => setMenuAberto((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>
        <div className="topbar-titulo">
          <span>Gestão de TI</span>
          <strong>{secaoAtual.rotulo}</strong>
        </div>
      </header>

      <div
        className={`overlay ${menuAberto ? 'visivel' : ''}`}
        onClick={() => setMenuAberto(false)}
        aria-hidden="true"
      />

      <nav
        id="menu-principal"
        className={`drawer ${menuAberto ? 'aberto' : ''}`}
        aria-label="Menu principal"
      >
        <ul>
          {SECOES.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                className="item-menu"
                aria-current={secao === s.id ? 'page' : undefined}
                onClick={() => irPara(s.id)}
              >
                <span className="item-menu-texto">
                  <strong>{s.rotulo}</strong>
                  <small>{s.dica}</small>
                </span>
                <span className="contagem">{contagens[s.id]}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <main className="conteudo">
        {secao === 'emprestimos' && (
          <EmprestimosView
            usuarios={usuarios}
            equipamentos={equipamentos}
            emprestimos={emprestimos}
            emprestadoIds={emprestadoIds}
            setEmprestimos={setEmprestimos}
          />
        )}
        {secao === 'equipamentos' && (
          <EquipamentosView
            equipamentos={equipamentos}
            emprestadoIds={emprestadoIds}
            setEquipamentos={setEquipamentos}
          />
        )}
        {secao === 'usuarios' && (
          <UsuariosView
            usuarios={usuarios}
            emprestimos={emprestimos}
            setUsuarios={setUsuarios}
          />
        )}
      </main>
    </div>
  )
}

/* ---------- Usuários ---------- */

function UsuariosView({
  usuarios,
  emprestimos,
  setUsuarios,
}: {
  usuarios: Usuario[]
  emprestimos: Emprestimo[]
  setUsuarios: (v: Usuario[]) => void
}) {
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [setor, setSetor] = useState('')
  const [erro, setErro] = useState('')

  function cadastrar(e: FormEvent) {
    e.preventDefault()
    const mail = email.trim().toLowerCase()
    if (!nome.trim() || !mail) {
      setErro('Informe nome e e-mail para cadastrar o usuário.')
      return
    }
    if (usuarios.some((u) => u.email.toLowerCase() === mail)) {
      setErro('Já existe um usuário com este e-mail.')
      return
    }
    setUsuarios([
      ...usuarios,
      { id: novoId(), nome: nome.trim(), email: mail, setor: setor.trim() || 'Sem setor', ativo: true },
    ])
    setNome('')
    setEmail('')
    setSetor('')
    setErro('')
  }

  function alternarAtivo(id: number) {
    setUsuarios(usuarios.map((u) => (u.id === id ? { ...u, ativo: !u.ativo } : u)))
  }

  function temEmprestimoAberto(id: number) {
    return emprestimos.some((e) => e.usuarioId === id && !e.devolvidoEm)
  }

  function remover(id: number) {
    if (temEmprestimoAberto(id)) return
    setUsuarios(usuarios.filter((u) => u.id !== id))
  }

  return (
    <section>
      <div className="cabecalho-secao">
        <h1>Usuários</h1>
        <p>Cadastre quem pode receber equipamentos e empréstimos.</p>
      </div>

      <form className="painel formulario" onSubmit={cadastrar}>
        <label>
          Nome
          <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome completo" />
        </label>
        <label>
          E-mail
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nome@empresa.com"
          />
        </label>
        <label>
          Setor
          <input value={setor} onChange={(e) => setSetor(e.target.value)} placeholder="Opcional" />
        </label>
        <button type="submit" className="botao-primario">
          Cadastrar usuário
        </button>
        {erro && (
          <p className="erro" role="alert">
            {erro}
          </p>
        )}
      </form>

      {usuarios.length === 0 ? (
        <p className="vazio">Nenhum usuário cadastrado ainda.</p>
      ) : (
        <ul className="lista">
          {usuarios.map((u) => {
            const aberto = temEmprestimoAberto(u.id)
            return (
              <li key={u.id} className="linha linha-usuario">
                <div>
                  <strong>{u.nome}</strong>
                  <div className="sub">{u.email}</div>
                </div>
                <div className="sub">{u.setor}</div>
                <div>
                  <span className={`status ${u.ativo ? 'status-disponivel' : 'status-manutencao'}`}>
                    {u.ativo ? 'Ativo' : 'Inativo'}
                  </span>
                  {aberto && <div className="sub">Com item em aberto</div>}
                </div>
                <div className="acoes">
                  <button type="button" className="acao" onClick={() => alternarAtivo(u.id)}>
                    {u.ativo ? 'Desativar' : 'Reativar'}
                  </button>
                  <button
                    type="button"
                    className="acao acao-perigo"
                    onClick={() => remover(u.id)}
                    disabled={aberto}
                    title={aberto ? 'Feche os empréstimos antes de remover' : undefined}
                  >
                    Remover
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

/* ---------- Equipamentos de TI ---------- */

function EquipamentosView({
  equipamentos,
  emprestadoIds,
  setEquipamentos,
}: {
  equipamentos: Equipamento[]
  emprestadoIds: Set<number>
  setEquipamentos: (v: Equipamento[]) => void
}) {
  const [patrimonio, setPatrimonio] = useState('')
  const [tipo, setTipo] = useState(TIPOS_EQUIPAMENTO[0])
  const [modelo, setModelo] = useState('')
  const [erro, setErro] = useState('')

  function cadastrar(e: FormEvent) {
    e.preventDefault()
    const pat = patrimonio.trim().toUpperCase()
    if (!pat) {
      setErro('Informe o número de patrimônio.')
      return
    }
    if (equipamentos.some((x) => x.patrimonio === pat)) {
      setErro(`O patrimônio ${pat} já está cadastrado.`)
      return
    }
    setEquipamentos([
      ...equipamentos,
      { id: novoId(), patrimonio: pat, tipo, modelo: modelo.trim() || 'Sem modelo', emManutencao: false },
    ])
    setPatrimonio('')
    setModelo('')
    setErro('')
  }

  function alternarManutencao(id: number) {
    setEquipamentos(
      equipamentos.map((x) => (x.id === id ? { ...x, emManutencao: !x.emManutencao } : x)),
    )
  }

  function remover(id: number) {
    if (emprestadoIds.has(id)) return
    setEquipamentos(equipamentos.filter((x) => x.id !== id))
  }

  function situacao(eq: Equipamento) {
    if (eq.emManutencao) return { tipo: 'manutencao' as const, rotulo: 'Em manutenção' }
    if (emprestadoIds.has(eq.id)) return { tipo: 'emprestado' as const, rotulo: 'Emprestado' }
    return { tipo: 'disponivel' as const, rotulo: 'Disponível' }
  }

  return (
    <section>
      <div className="cabecalho-secao">
        <h1>Equipamentos de TI</h1>
        <p>Registre o patrimônio e acompanhe o que está disponível.</p>
      </div>

      <form className="painel formulario" onSubmit={cadastrar}>
        <label>
          Patrimônio
          <input
            value={patrimonio}
            onChange={(e) => setPatrimonio(e.target.value)}
            placeholder="TI-0005"
          />
        </label>
        <label>
          Tipo
          <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
            {TIPOS_EQUIPAMENTO.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label>
          Modelo
          <input value={modelo} onChange={(e) => setModelo(e.target.value)} placeholder="Opcional" />
        </label>
        <button type="submit" className="botao-primario">
          Cadastrar equipamento
        </button>
        {erro && (
          <p className="erro" role="alert">
            {erro}
          </p>
        )}
      </form>

      {equipamentos.length === 0 ? (
        <p className="vazio">Nenhum equipamento cadastrado ainda.</p>
      ) : (
        <ul className="lista">
          {equipamentos.map((eq) => {
            const s = situacao(eq)
            const emUso = emprestadoIds.has(eq.id)
            return (
              <li key={eq.id} className="linha linha-equipamento">
                <div>
                  <strong>{eq.patrimonio}</strong>
                  <div className="sub">{eq.tipo}</div>
                </div>
                <div className="sub">{eq.modelo}</div>
                <div>
                  <span className={`status status-${s.tipo}`}>{s.rotulo}</span>
                </div>
                <div className="acoes">
                  <button
                    type="button"
                    className="acao"
                    onClick={() => alternarManutencao(eq.id)}
                    disabled={emUso}
                    title={emUso ? 'Devolva o item antes de enviar para manutenção' : undefined}
                  >
                    {eq.emManutencao ? 'Marcar como disponível' : 'Enviar para manutenção'}
                  </button>
                  <button
                    type="button"
                    className="acao acao-perigo"
                    onClick={() => remover(eq.id)}
                    disabled={emUso}
                  >
                    Remover
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

/* ---------- Empréstimos ---------- */

function EmprestimosView({
  usuarios,
  equipamentos,
  emprestimos,
  emprestadoIds,
  setEmprestimos,
}: {
  usuarios: Usuario[]
  equipamentos: Equipamento[]
  emprestimos: Emprestimo[]
  emprestadoIds: Set<number>
  setEmprestimos: (v: Emprestimo[]) => void
}) {
  const [usuarioId, setUsuarioId] = useState('')
  const [equipamentoId, setEquipamentoId] = useState('')
  const [descricao, setDescricao] = useState('')
  const [previsao, setPrevisao] = useState('')
  const [erro, setErro] = useState('')
  const [filtro, setFiltro] = useState<FiltroEmprestimo>('abertos')

  const usuariosAtivos = usuarios.filter((u) => u.ativo)
  const disponiveis = equipamentos.filter((eq) => !eq.emManutencao && !emprestadoIds.has(eq.id))

  const nomeUsuario = (id: number) => usuarios.find((u) => u.id === id)?.nome ?? 'Usuário removido'

  const nomeItem = (e: Emprestimo) => {
    if (e.equipamentoId === null) return e.descricao
    const eq = equipamentos.find((x) => x.id === e.equipamentoId)
    return eq ? `${eq.tipo} ${eq.modelo} (${eq.patrimonio})` : e.descricao || 'Equipamento removido'
  }

  function registrar(e: FormEvent) {
    e.preventDefault()
    if (!usuarioId) {
      setErro('Escolha quem vai receber o item.')
      return
    }
    if (!equipamentoId && !descricao.trim()) {
      setErro('Escolha um equipamento de TI ou descreva o item emprestado.')
      return
    }
    if (!previsao) {
      setErro('Informe a data prevista de devolução.')
      return
    }
    if (previsao < hoje()) {
      setErro('A devolução prevista não pode ser anterior a hoje.')
      return
    }
    setEmprestimos([
      {
        id: novoId(),
        usuarioId: Number(usuarioId),
        equipamentoId: equipamentoId ? Number(equipamentoId) : null,
        descricao: descricao.trim(),
        saida: hoje(),
        previsao,
        devolvidoEm: null,
      },
      ...emprestimos,
    ])
    setUsuarioId('')
    setEquipamentoId('')
    setDescricao('')
    setPrevisao('')
    setErro('')
  }

  function registrarDevolucao(id: number) {
    setEmprestimos(emprestimos.map((e) => (e.id === id ? { ...e, devolvidoEm: hoje() } : e)))
  }

  const lista = emprestimos.filter((e) => {
    if (filtro === 'abertos') return !e.devolvidoEm
    if (filtro === 'devolvidos') return !!e.devolvidoEm
    return true
  })

  return (
    <section>
      <div className="cabecalho-secao">
        <h1>Empréstimos</h1>
        <p>Registre quem recebeu o quê e quando deve devolver.</p>
      </div>

      <form className="painel formulario" onSubmit={registrar}>
        <label>
          Usuário
          <select value={usuarioId} onChange={(e) => setUsuarioId(e.target.value)}>
            <option value="">Selecione</option>
            {usuariosAtivos.map((u) => (
              <option key={u.id} value={u.id}>
                {u.nome}
              </option>
            ))}
          </select>
        </label>
        <label>
          Equipamento de TI
          <select value={equipamentoId} onChange={(e) => setEquipamentoId(e.target.value)}>
            <option value="">Nenhum (outro item)</option>
            {disponiveis.map((eq) => (
              <option key={eq.id} value={eq.id}>
                {eq.tipo} {eq.modelo} ({eq.patrimonio})
              </option>
            ))}
          </select>
        </label>
        <label>
          Outro item
          <input
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder="Ex.: cabo HDMI"
          />
        </label>
        <label>
          Devolver até
          <input type="date" value={previsao} min={hoje()} onChange={(e) => setPrevisao(e.target.value)} />
        </label>
        <button type="submit" className="botao-primario">
          Registrar empréstimo
        </button>
        {erro && (
          <p className="erro" role="alert">
            {erro}
          </p>
        )}
      </form>

      <div className="abas" role="group" aria-label="Filtrar empréstimos">
        {(['abertos', 'devolvidos', 'todos'] as FiltroEmprestimo[]).map((f) => (
          <button
            key={f}
            type="button"
            className="aba"
            aria-pressed={filtro === f}
            onClick={() => setFiltro(f)}
          >
            {f === 'abertos' ? 'Em aberto' : f === 'devolvidos' ? 'Devolvidos' : 'Todos'}
          </button>
        ))}
      </div>

      {lista.length === 0 ? (
        <p className="vazio">Nenhum empréstimo nesta lista.</p>
      ) : (
        <ul className="lista">
          {lista.map((e) => {
            const atrasado = !e.devolvidoEm && e.previsao < hoje()
            return (
              <li key={e.id} className="linha linha-emprestimo">
                <div>
                  <strong>{nomeItem(e)}</strong>
                  <div className="sub">{nomeUsuario(e.usuarioId)}</div>
                </div>
                <div className="sub">
                  Saída em {formataData(e.saida)}
                  <br />
                  Devolver até {formataData(e.previsao)}
                </div>
                <div>
                  {e.devolvidoEm ? (
                    <span className="status status-disponivel">
                      Devolvido em {formataData(e.devolvidoEm)}
                    </span>
                  ) : atrasado ? (
                    <span className="status status-atrasado">Atrasado</span>
                  ) : (
                    <span className="status status-emprestado">Em aberto</span>
                  )}
                </div>
                <div className="acoes">
                  {!e.devolvidoEm && (
                    <button type="button" className="acao" onClick={() => registrarDevolucao(e.id)}>
                      Registrar devolução
                    </button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
