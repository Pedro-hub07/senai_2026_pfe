"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Header from "../components/header";
import styles from "../styles/ui.module.css";
import { getAlunos, getNotas, deleteNota, saveNota } from "../lib/storage";

const CAMPOS = ["t1", "t2", "n1", "n2", "n3"];

export default function ListaNotas() {
  const [alunos, setAlunos] = useState([]);
  const [notas, setNotas] = useState([]);
  const [filtroAluno, setFiltroAluno] = useState("todos");

  // Estado da edição
  const [editandoId, setEditandoId] = useState(null);
  const [formEdicao, setFormEdicao] = useState({});

  function carregar() {
    setAlunos(getAlunos());
    setNotas(getNotas());
  }

  useEffect(() => {
    carregar();
  }, []);

  const alunosPorId = useMemo(() => {
    const mapa = new Map();
    alunos.forEach((aluno) => mapa.set(aluno.id, aluno));
    return mapa;
  }, [alunos]);

  const notasFiltradas = useMemo(() => {
    if (filtroAluno === "todos") return notas;
    return notas.filter((nota) => nota.alunoId === filtroAluno);
  }, [notas, filtroAluno]);

  const media = useMemo(() => {
    if (notasFiltradas.length === 0) return "—";

    let soma = 0;
    let quantidade = 0;

    notasFiltradas.forEach((nota) => {
      CAMPOS.forEach((campo) => {
        soma += Number(nota[campo] || 0);
      });
      quantidade += CAMPOS.length;
    });

    return (soma / quantidade).toFixed(1);
  }, [notasFiltradas]);

  function handleDelete(id) {
    const confirmado = window.confirm("Remover estas notas?");
    if (!confirmado) return;

    deleteNota(id);
    carregar();
  }

  // ---------- EDIÇÃO ----------

  function iniciarEdicao(nota) {
    setEditandoId(nota.id);
    setFormEdicao({
      t1: nota.t1 ?? 0,
      t2: nota.t2 ?? 0,
      n1: nota.n1 ?? 0,
      n2: nota.n2 ?? 0,
      n3: nota.n3 ?? 0,
    });
  }

  function cancelarEdicao() {
    setEditandoId(null);
    setFormEdicao({});
  }

  function handleChangeEdicao(campo, valor) {
    setFormEdicao((anterior) => ({ ...anterior, [campo]: valor }));
  }

  function salvarEdicao(nota) {
    // Validação: cada nota deve estar entre 0 e 10
    for (const campo of CAMPOS) {
      const valor = Number(formEdicao[campo]);

      if (formEdicao[campo] === "" || Number.isNaN(valor) || valor < 0 || valor > 10) {
        alert(`A nota ${campo.toUpperCase()} deve ser um número entre 0 e 10.`);
        return;
      }
    }

    const dadosNumericos = {};
    CAMPOS.forEach((campo) => {
      dadosNumericos[campo] = Number(formEdicao[campo]);
    });

    saveNota({ ...nota, ...dadosNumericos });
    cancelarEdicao();
    carregar();
  }

  return (
    <>
      <Header />

      <main className={styles.page}>
        <div className={styles.pageHead}>
          <span className={styles.eyebrow}>Notas</span>
          <h1>Lista de notas</h1>
          <p>Boletim com T1, T2, N1, N2 e N3.</p>
        </div>

        <div className={styles.statRow}>
          <div className={styles.stat}>
            <span>Lançamentos</span>
            <strong>{notasFiltradas.length}</strong>
          </div>

          <div className={styles.stat}>
            <span>Média geral</span>
            <strong>{media}</strong>
          </div>

          <div className={styles.stat}>
            <span>Alunos</span>
            <strong>{alunos.length}</strong>
          </div>
        </div>

        <div className={styles.toolbar}>
          <select
            value={filtroAluno}
            onChange={(e) => setFiltroAluno(e.target.value)}
          >
            <option value="todos">Todos os alunos</option>

            {alunos.map((aluno) => (
              <option key={aluno.id} value={aluno.id}>
                {aluno.nome}
              </option>
            ))}
          </select>

          <Link href="/notaluno" className={styles.buttonPrimary}>
            Lançar notas
          </Link>
        </div>

        {notasFiltradas.length === 0 ? (
          <div className={styles.emptyState}>
            <p>Nenhuma nota lançada ainda.</p>
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Aluno</th>
                  <th>T1</th>
                  <th>T2</th>
                  <th>N1</th>
                  <th>N2</th>
                  <th>N3</th>
                  <th>Ação</th>
                </tr>
              </thead>

              <tbody>
                {notasFiltradas.map((nota) => {
                  const emEdicao = editandoId === nota.id;

                  return (
                    <tr key={nota.id}>
                      <td>
                        {alunosPorId.get(nota.alunoId)?.nome ?? "Aluno removido"}
                      </td>

                      {CAMPOS.map((campo) => (
                        <td key={campo}>
                          {emEdicao ? (
                            <input
                              type="number"
                              min="0"
                              max="10"
                              step="0.1"
                              value={formEdicao[campo]}
                              onChange={(e) =>
                                handleChangeEdicao(campo, e.target.value)
                              }
                              className={styles.inputNota}
                            />
                          ) : (
                            Number(nota[campo] || 0).toFixed(1)
                          )}
                        </td>
                      ))}

                      <td>
                        <div className={styles.actions}>
                          {emEdicao ? (
                            <>
                              <button
                                className={styles.buttonPrimary}
                                onClick={() => salvarEdicao(nota)}
                              >
                                Salvar
                              </button>
                              <button
                                className={styles.buttonSecondary}
                                onClick={cancelarEdicao}
                              >
                                Cancelar
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                className={styles.buttonSecondary}
                                onClick={() => iniciarEdicao(nota)}
                              >
                                Editar
                              </button>
                              <button
                                className={styles.buttonDanger}
                                onClick={() => handleDelete(nota.id)}
                              >
                                Remover
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </>
  );
}