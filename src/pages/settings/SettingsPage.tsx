import { useCallback, useEffect, useState, type FormEvent } from "react";
import { PORTAL_SETTINGS_DEFAULTS } from "@/domain/portalSettingsDefaults";
import { fetchPortalSettings, savePortalSettings } from "@/services/api/portalSettingsApi";
import type { PortalSettingsSnapshot } from "@/types/portalSettings";
import "@/styles/settings.css";

function cloneSettings(s: PortalSettingsSnapshot): PortalSettingsSnapshot {
  return JSON.parse(JSON.stringify(s)) as PortalSettingsSnapshot;
}

export function SettingsPage() {
  const [data, setData] = useState<PortalSettingsSnapshot>(() =>
    cloneSettings(PORTAL_SETTINGS_DEFAULTS),
  );
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const remote = await fetchPortalSettings();
      setData(cloneSettings(remote));
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : "Erro ao carregar configurações.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function updatePoliticas(p: Partial<PortalSettingsSnapshot["politicas"]>) {
    setData((d) => ({ ...d, politicas: { ...d.politicas, ...p } }));
    setSaved(false);
    setSaveError(null);
  }

  function updateAlertas(a: Partial<PortalSettingsSnapshot["alertas"]>) {
    setData((d) => ({ ...d, alertas: { ...d.alertas, ...a } }));
    setSaved(false);
    setSaveError(null);
  }

  function updateAmbiente(a: Partial<PortalSettingsSnapshot["ambiente"]>) {
    setData((d) => ({ ...d, ambiente: { ...d.ambiente, ...a } }));
    setSaved(false);
    setSaveError(null);
  }

  function updateSeguranca(s: Partial<PortalSettingsSnapshot["seguranca"]>) {
    setData((d) => ({ ...d, seguranca: { ...d.seguranca, ...s } }));
    setSaved(false);
    setSaveError(null);
  }

  async function salvar(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);
    try {
      await savePortalSettings(data);
      setSaved(true);
      window.setTimeout(() => setSaved(false), 4000);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Falha ao gravar.");
    } finally {
      setSaving(false);
    }
  }

  function restaurar() {
    setData(cloneSettings(PORTAL_SETTINGS_DEFAULTS));
    setSaved(false);
    setSaveError(null);
  }

  if (loading) {
    return (
      <div className="cp-setPage">
        <p className="cp-setDesc">A carregar configurações do servidor…</p>
      </div>
    );
  }

  return (
    <div className="cp-setPage">
      <header className="cp-setHeader">
        <div>
          <h1 className="cp-setTitle">Configurações</h1>
          <p className="cp-setDesc">
            Parâmetros do portal persistidos em SQLite via <code>PUT /api/portal-settings</code>.
          </p>
          {loadError ? (
            <p className="cp-formError" role="alert">
              {loadError}{" "}
              <button type="button" className="cp-linkButton" onClick={() => void load()}>
                Tentar novamente
              </button>
            </p>
          ) : null}
        </div>
      </header>

      {saved ? (
        <div className="cp-setBanner" role="status">
          Alterações gravadas no servidor.
        </div>
      ) : null}
      {saveError ? (
        <div className="cp-formError" role="alert" style={{ marginBottom: "1rem" }}>
          {saveError}
        </div>
      ) : null}

      <form className="cp-setForm" onSubmit={(e) => void salvar(e)}>
        <section className="cp-setSection">
          <h2 className="cp-setSectionTitle">Políticas de compra</h2>
          <p className="cp-setSectionHint">
            SLA, prazos de cotação e janela de alerta de contratos aplicam-se às regras do portal.
          </p>
          <div className="cp-setGrid">
            <label className="cp-setField">
              <span>SLA da requisição (horas)</span>
              <input
                type="number"
                min={1}
                max={720}
                className="cp-setInput"
                value={data.politicas.slaRequisicaoHoras}
                onChange={(e) =>
                  updatePoliticas({ slaRequisicaoHoras: Number(e.target.value) || 0 })
                }
              />
            </label>
            <label className="cp-setField">
              <span>Prazo padrão de cotação (dias)</span>
              <input
                type="number"
                min={1}
                max={90}
                className="cp-setInput"
                value={data.politicas.prazoCotacaoDias}
                onChange={(e) =>
                  updatePoliticas({ prazoCotacaoDias: Number(e.target.value) || 0 })
                }
              />
            </label>
            <label className="cp-setField">
              <span>Alerta de renovação de contrato (dias antes)</span>
              <input
                type="number"
                min={7}
                max={365}
                className="cp-setInput"
                value={data.politicas.alertaRenovacaoContratoDias}
                onChange={(e) =>
                  updatePoliticas({ alertaRenovacaoContratoDias: Number(e.target.value) || 0 })
                }
              />
            </label>
          </div>
        </section>

        <section className="cp-setSection">
          <h2 className="cp-setSectionTitle">Notificações por e-mail</h2>
          <div className="cp-setChecks">
            <label className="cp-setCheck">
              <input
                type="checkbox"
                checked={data.alertas.emailPedidosAtrasados}
                onChange={(e) => updateAlertas({ emailPedidosAtrasados: e.target.checked })}
              />
              Pedidos atrasados e cobranças ao fornecedor
            </label>
            <label className="cp-setCheck">
              <input
                type="checkbox"
                checked={data.alertas.emailContratosRenovacao}
                onChange={(e) => updateAlertas({ emailContratosRenovacao: e.target.checked })}
              />
              Contratos na janela de renovação
            </label>
            <label className="cp-setCheck">
              <input
                type="checkbox"
                checked={data.alertas.digestDiario}
                onChange={(e) => updateAlertas({ digestDiario: e.target.checked })}
              />
              Resumo diário (digest) para gestores
            </label>
          </div>
        </section>

        <section className="cp-setSection">
          <h2 className="cp-setSectionTitle">Ambiente</h2>
          <div className="cp-setGrid">
            <label className="cp-setField">
              <span>Nome de exibição</span>
              <input
                type="text"
                className="cp-setInput"
                value={data.ambiente.nomeExibicao}
                onChange={(e) => updateAmbiente({ nomeExibicao: e.target.value })}
              />
            </label>
            <label className="cp-setField">
              <span>Identificador técnico</span>
              <input
                type="text"
                className="cp-setInput"
                value={data.ambiente.identificador}
                onChange={(e) => updateAmbiente({ identificador: e.target.value })}
              />
            </label>
            <label className="cp-setField">
              <span>Fuso horário</span>
              <select
                className="cp-setInput"
                value={data.ambiente.fuso}
                onChange={(e) => updateAmbiente({ fuso: e.target.value })}
              >
                <option value="America/Sao_Paulo">America/São_Paulo</option>
                <option value="America/Manaus">America/Manaus</option>
                <option value="America/Fortaleza">America/Fortaleza</option>
              </select>
            </label>
          </div>
        </section>

        <section className="cp-setSection">
          <h2 className="cp-setSectionTitle">Segurança da sessão</h2>
          <div className="cp-setGrid">
            <label className="cp-setField">
              <span>Timeout da sessão (minutos)</span>
              <input
                type="number"
                min={15}
                max={1440}
                className="cp-setInput"
                value={data.seguranca.sessaoMinutos}
                onChange={(e) =>
                  updateSeguranca({ sessaoMinutos: Number(e.target.value) || 0 })
                }
              />
            </label>
            <label className="cp-setCheck cp-setCheck--solo">
              <input
                type="checkbox"
                checked={data.seguranca.exigirMfaComprador}
                onChange={(e) => updateSeguranca({ exigirMfaComprador: e.target.checked })}
              />
              Exigir MFA para perfil comprador (política futura)
            </label>
          </div>
        </section>

        <div className="cp-setActions">
          <button type="submit" className="cp-btn cp-btn--primary" disabled={saving}>
            {saving ? "A gravar…" : "Salvar alterações"}
          </button>
          <button type="button" className="cp-btn cp-btn--ghost" onClick={restaurar}>
            Restaurar padrões
          </button>
        </div>
      </form>
    </div>
  );
}
