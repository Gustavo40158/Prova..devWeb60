// src/pages/CrudProdutos.jsx
import { useEffect, useState } from "react";
import "./CrudProdutos.css";

const API= "http://localhost:4000/api/produtos";



export default function CrudProdutos() {
  const [lista, setLista] = useState([]);
  const [form, setForm] = useState({
    id: null,
    nome: "",
    descricao: "",
    categoria_id: "",
    marca_id: "",
    preco: "",
    estoque: "",
  });

  const emEdicao = form.id !== null;

  useEffect(() => {
    carregarProdutos();
  }, [lista]);

  async function carregarProdutos() {
    const res = await fetch(API);
    const dados = await res.json();
    setLista(dados || []);
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  }

  function limparForm() {
    setForm({ id: null, nome: "", descricao: "" , categoria_id: "",marca_id: "",preco: "",estoque: "", });
  }

  async function criarProdutos() {
    console.log(form)
    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nome: form.nome,
        descricao: form.descricao,
        categoria_id: form.categoria_id,
        marca_id: form.marca_id,
        preco: form.preco,
        estoque: form.estoque,
      }),
    });

    
    // algumas APIs retornam {id: X}; outras retornam o objeto completo
    const novo = await res.json();
    console.log(novo)

    // se sua API retornar só {id}, podemos recarregar a lista
    if (!novo || !novo.id) {
      await carregarProdutos();
    } else {
      // insere na lista local para sensação de velocidade
      setLista((antiga) => [novo, ...antiga]);
    }

    limparForm();
  }

  async function atualizarProdutos() {
    const res = await fetch(`${API}/${form.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nome: form.nome,
        descricao: form.descricao,
        categoria_id: form.categoria_id,
        marca_id: form.marca_id,
        preco: form.preco,
        estoque: form.estoque,
      }),
    });

    const atualizado = await res.json();

    // se a API não devolver o objeto completo, recarregue a lista
    if (!atualizado || !atualizado.id) {
      await carregarProdutos();
    } else {
      setLista((itens) =>
        itens.map((c) => (c.id === atualizado.id ? atualizado : c))
      );
    }
    limparForm();
  }

  async function removerProdutos(id) {
    const confirmar = window.confirm("Tem certeza que deseja excluir este produto?");
    if (!confirmar) return;

    await fetch(`${API}/${id}`, { method: "DELETE" });
    setLista((itens) => itens.filter((c) => c.id !== id));
  }

  function iniciarEdicao(cat) {
    setForm(cat);
  }

  function onSubmit(e) {
    e.preventDefault();
    if (!form.nome.trim()) {
      alert("Nome é obrigatório.");
      return;
    }
    if (emEdicao) atualizarProdutos();
    else criarProdutos();
  }

  return (
    <div className="card crud">
      <h2 className="crud__title">Gestão de Produtos</h2>
      <p className="crud__subtitle">CRUD simples de Produtos consumindo API.</p>

      {/* FORMULÁRIO */}
      <form onSubmit={onSubmit} className="crud__form">
        <div className="form-row">
          <div className="form-field">
            <label className="label">Nome *</label>
            <input
              className="input"
              type="text"
              name="nome"
              value={form.nome}
              onChange={handleChange}
              placeholder="Ex.: Monitores"
            />
          </div>

          <div className="form-field">
            <label className="label">Descrição</label>
            <input
              className="input"
              type="text"
              name="descricao"
              value={form.descricao}
              onChange={handleChange}
              placeholder="Opcional"
            />
          </div>
          <div className="form-field">
            <label className="label">Categoria</label>
            <input
              className="input"
              type="number"
              name="categoria_id"
              value={form.categoria_id}
              onChange={handleChange}
              placeholder="Ex.: 0"
            />
          </div>
          <div className="form-field">
            <label className="label">Marca</label>
            <input
              className="input"
              type="number"
              name="marca_id"
              value={form.marca_id}
              onChange={handleChange}
              placeholder="Ex.: Red Dragon"
            />
          </div>
          <div className="form-field">
            <label className="label">Preço</label>
            <input
              className="input"
              type="text"
              name="preco"
              value={form.preco}
              onChange={handleChange}
              placeholder="$$$$$"
            />
          </div>
          <div className="form-field">
            <label className="label">Estoque</label>
            <input
              className="input"
              type="text"
              name="estoque"
              value={form.estoque}
              onChange={handleChange}
              placeholder="estoque"
            />
          </div>
        </div>

        <div className="actions">
          <button type="submit" className="btn btn-primary">
            {emEdicao ? "Atualizar" : "Adicionar"}
          </button>
          <button type="button" onClick={limparForm} className="btn btn-ghost">
            Limpar
          </button>
        </div>
      </form>

      {/* LISTA */}
      <table className="table">
        <thead>
          <tr>
            <th className="th">Nome</th>
            <th className="th">Descrição</th>
            <th className="th">Ações</th>
            <th className="th">Categorias</th>
            <th className="th">Preços</th>
            <th className="th">Estoques</th>
          </tr>
        </thead>
        <tbody>
          {lista.length === 0 ? (
            <tr>
              <td className="td" colSpan={3}>— Nenhum produto cadastrado —</td>
            </tr>
          ) : (
            lista.map((c) => (
              <tr key={c.id}>
                <td className="td">{c.nome}</td>
                <td className="td">{c.descricao || "—"}</td>
                <td className="td">{c.categoria_id || "—"}</td>
                <td className="td">{c.marca_id || "—"}</td>
                <td className="td">{c.preco || "—"}</td>
                <td className="td">{c.estoque || "—"}</td>
                <td className="td">
                  <div className="row-actions">
                    <button className="btn btn-small" onClick={() => iniciarEdicao(c)}>Editar</button>
                    <button className="btn btn-small" onClick={() => removerProdutos(c.id)}>Remover</button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

