import type { ReactNode } from "react";

interface ModulePageProps {
  title: string;
  description: string;
  /** Conteúdo futuro do módulo; por enquanto placeholder premium */
  children?: ReactNode;
}

export function ModulePage({ title, description, children }: ModulePageProps) {
  return (
    <div className="cp-module">
      <header className="cp-moduleHeader">
        <div>
          <h2 className="cp-moduleTitle">{title}</h2>
          <p className="cp-moduleDesc">{description}</p>
        </div>
        <div className="cp-moduleHeaderActions">
          <span className="cp-pill cp-pill--muted">Portal Certa · dados no servidor</span>
        </div>
      </header>

      <div className="cp-moduleBody">
        {children ?? (
          <section className="cp-card cp-card--empty">
            <h3 className="cp-cardTitle">Módulo em construção</h3>
            <p className="cp-cardText">
              Esta área receberá tabelas, filtros, integração com API REST e preparação para
              NetSuite conforme o roadmap do produto.
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
