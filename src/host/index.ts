import Phaser from "phaser";
import { pantomimeManifest } from "../manifest.js";
import type { PantomimeState } from "../protocol.js";
import { bindPlatformTheme, tokens } from "./platformTheme.js";
import type { SupportedLanguage } from "@open-party-lab/game-core";
interface HostState { game?: { phase?: string; state?: unknown } | null; room?: { language?: SupportedLanguage; pausedBy?: unknown } | null; }
interface HostClient { subscribe(callback: (state: HostState) => void): () => void; getServerTime?(): number; }

export class PantomimeHostScene extends Phaser.Scene {
  private unsubscribe?: () => void;
  private latest: HostState = {};
  private root?: HTMLDivElement;
  private timer?: HTMLElement;
  private client?: HostClient;
  private lastRenderKey = "";
  constructor() { super(pantomimeManifest.hostView); }
  create(): void {
    bindPlatformTheme(this.registry);
    const parent = this.game.canvas.parentElement;
    this.root = document.createElement("div");
    this.root.className = "pantomime-host";
    parent?.append(this.root);
    this.client = this.registry.get("hostClient") as HostClient;
    this.unsubscribe = this.client.subscribe((state) => { this.latest = state; this.render(); });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => { this.unsubscribe?.(); this.root?.remove(); this.root = undefined; this.timer = undefined; this.lastRenderKey = ""; });
  }
  private render(): void {
    if (!this.root) return;
    const state = (this.latest.game?.state ?? {}) as Partial<PantomimeState>;
    const language = this.latest.room?.language ?? "de";
    const theme = tokens();
    const renderKey = [
      language,
      theme.color.surface,
      theme.color.text,
      theme.color.textSoft,
      theme.color.line,
      state.turnNumber ?? 1,
      state.actorPlayerId ?? "",
      state.actorName ?? "",
      state.actorTeamId ?? "",
      state.stage ?? "",
      state.mode ?? "",
      state.skipLimit ?? 3,
      state.skipsUsed ?? 0,
      state.teamScores?.team1 ?? 0,
      state.teamScores?.team2 ?? 0,
      (state.entries ?? []).map((e) => `${e.id}:${e.term}:${e.status}:${e.guesserPlayerId ?? ""}`).join("|"),
      (state.players ?? []).map((p) => `${p.id}:${p.name}:${p.teamId}:${state.gameScores?.[p.id] ?? 0}`).join("|")
    ].join("\n");
    if (renderKey === this.lastRenderKey) {
      this.update();
      return;
    }
    this.lastRenderKey = renderKey;
    const scroll = this.root.querySelector(".pm-words")?.scrollTop ?? 0;
    this.root.replaceChildren(); this.timer = undefined;
    const say = (de: string, en: string, es: string, fr: string, ptBR: string) => ({ de, en, es, fr, "pt-BR": ptBR })[language];
    const style = document.createElement("style");
    style.textContent = `
      .pantomime-host{position:absolute;inset:0;z-index:5;box-sizing:border-box;display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:22px;padding:clamp(20px,4vw,56px);background:${theme.color.surface};color:${theme.color.text};font-family:system-ui,sans-serif}
      .pm-header{display:flex;align-items:center;justify-content:space-between;gap:24px}.pm-header h1{font:700 clamp(28px,4vw,54px)/1.1 Georgia,serif;margin:8px 0}.pm-kicker{color:${theme.color.textSoft};font-size:14px;text-transform:uppercase;letter-spacing:.12em}.pm-timer{font:700 clamp(38px,6vw,78px)/1 ui-monospace,monospace;font-variant-numeric:tabular-nums;white-space:nowrap}
      .pm-body{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(240px,1fr);gap:40px;min-height:0}.pm-body section{min-width:0;min-height:0;display:flex;flex-direction:column}.pm-body h2{font-size:20px;margin:0 0 14px}.pm-words{overflow:auto;min-height:0;flex:1}.pm-row{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:20px;padding:14px 0;border-bottom:1px solid ${theme.color.line};font-size:clamp(16px,1.8vw,24px);overflow-wrap:anywhere}.pm-row span:last-child{color:${theme.color.textSoft}}.pm-scores{overflow:auto}.pm-scores p{display:flex;justify-content:space-between;gap:16px;font-size:20px;margin:0;padding:10px 0;border-bottom:1px solid ${theme.color.line}}.pm-members{font-size:14px!important;color:${theme.color.textSoft};border:0!important}.pm-footer{font-size:clamp(16px,1.7vw,22px);color:${theme.color.textSoft};line-height:1.4}.pm-empty{font-size:clamp(22px,3vw,38px);line-height:1.3;color:${theme.color.textSoft};padding:30px 0;max-width:30ch}
      @media(max-width:700px){.pm-body{grid-template-columns:1fr;overflow:auto;gap:24px}.pm-body section{min-height:180px}.pm-header{gap:12px}.pm-row{font-size:16px}.pantomime-host{gap:16px}}
    `;
    this.root.append(style);
    const add = (parent: HTMLElement, tag: string, text: string, cls?: string) => {
      const element = document.createElement(tag); element.textContent = text; if (cls) element.className = cls; parent.append(element); return element;
    };
    const header = add(this.root, "header", "", "pm-header");
    const title = add(header, "div", "");
    const modeLabel = state.mode === "team" ? say("Teams", "Teams", "Equipos", "Équipes", "Equipes") : say("Solo", "Solo", "Individual", "Solo", "Solo");
    add(title, "div", `${say("Pantomime", "Charades", "Mímica", "Mimes", "Mímica")} · ${modeLabel} · ${say("Zug", "Turn", "Turno", "Tour", "Turno")} ${state.turnNumber ?? 1}`, "pm-kicker");
    add(title, "h1", !state.actorPlayerId ? say("Pantomime startet gleich", "Charades starts shortly", "La mímica empieza pronto", "Les mimes commencent bientôt", "A mímica começa em breve") : state.stage === "review" ? say(`${state.actorName ?? "…"} prüft die Treffer`, `${state.actorName ?? "…"} checks the guesses`, `${state.actorName ?? "…"} revisa los aciertos`, `${state.actorName ?? "…"} vérifie les réponses`, `${state.actorName ?? "…"} confere os acertos`)
      : state.stage === "acting" ? say(`${state.actorName ?? "…"} stellt dar`, `${state.actorName ?? "…"} is acting`, `${state.actorName ?? "…"} está actuando`, `${state.actorName ?? "…"} mime`, `${state.actorName ?? "…"} está encenando`)
      : say(`${state.actorName ?? "…"} ist dran`, `${state.actorName ?? "…"} is next`, `Sigue ${state.actorName ?? "…"}`, `À ${state.actorName ?? "…"}`, `É a vez de ${state.actorName ?? "…"}`));
    this.timer = add(header, "div", "", "pm-timer");
    const body = add(this.root, "div", "", "pm-body");
    const words = add(body, "section", "");
    add(words, "h2", say("Begriffe & Ratende", "Words & guessers", "Palabras y adivinadores", "Mots et personnes qui devinent", "Palavras e quem adivinha"));
    const list = add(words, "div", "", "pm-words");
    if (!state.entries?.length) add(list, "p", state.stage === "ready"
      ? say("Der Darsteller deckt auf dem Handy den ersten Begriff auf. Erst dann läuft die Zeit.", "The actor reveals their first word on the phone to start the clock.", "Quien actúa revela la primera palabra en su celular para iniciar el reloj.", "La personne qui mime révèle le premier mot sur son téléphone pour lancer le chrono.", "Quem atua revela a primeira palavra no celular para iniciar o cronômetro.")
      : say("Ratet laut. Wer richtig liegt, drückt Erraten auf dem Handy.", "Guess out loud. Tap Guessed on your phone when you get it right.", "Adivinen en voz alta. Pulsen ¡Adivinada! en el celular al acertar.", "Devinez à voix haute. Appuyez sur Trouvé sur votre téléphone si vous avez bon.", "Adivinhem em voz alta. Toquem em Acertei! no celular quando acertarem."), "pm-empty");
    for (const entry of state.entries ?? []) {
      const row = add(list, "div", "", "pm-row");
      add(row, "strong", entry.term);
      const guesser = state.players?.find((p) => p.id === entry.guesserPlayerId);
      add(row, "span", guesser ? `${guesser.name}${state.mode === "team" ? ` · ${guesser.teamId === "team1" ? "Team 1" : "Team 2"}` : ""}`
        : entry.status === "timeout" ? say("Offen bei Zeitablauf", "Unfinished", "Pendiente al acabarse el tiempo", "Non résolu à la fin du chrono", "Não resolvida quando o tempo acabou") : say("Kein Punkt / übersprungen", "No point / skipped", "Sin punto / saltada", "Aucun point / passé", "Sem ponto / pulada"));
    }
    list.scrollTop = state.stage === "review" ? scroll : list.scrollHeight;
    const scores = add(body, "section", "");
    add(scores, "h2", say("Punktestand", "Standings", "Marcador", "Scores", "Placar"));
    const standings = add(scores, "div", "", "pm-scores");
    if (state.mode === "team") {
      for (const team of ["team1", "team2"] as const) {
        const line = add(standings, "p", ""); add(line, "strong", team === "team1" ? "Team 1" : "Team 2"); add(line, "span", String(state.teamScores?.[team] ?? 0));
        add(standings, "p", (state.players ?? []).filter((p) => p.teamId === team).map((p) => p.name).join(" · "), "pm-members");
      }
    } else for (const player of [...(state.players ?? [])].sort((a,b) => (state.gameScores?.[b.id] ?? 0) - (state.gameScores?.[a.id] ?? 0))) {
      const line = add(standings, "p", ""); add(line, "span", player.name); add(line, "strong", String(state.gameScores?.[player.id] ?? 0));
    }
    add(this.root, "footer", state.stage === "review"
      ? say("Treffer können korrigiert werden. Erst nach Bestätigung des Darstellers ist die nächste Person dran.", "Claims may be corrected. The next actor starts only after the current actor confirms.", "Se pueden corregir los aciertos. La siguiente persona empieza cuando quien actúa confirma.", "Les réponses peuvent être corrigées. Le prochain tour commence après confirmation.", "Os acertos podem ser corrigidos. A próxima pessoa começa após a confirmação de quem atua.")
      : state.stage === "ready" ? say("Warten auf das erste Aufdecken · die Zeit läuft noch nicht.", "Waiting for the first reveal · no time is being used.", "Esperando la primera revelación · el reloj aún no corre.", "En attente de la première révélation · le chrono est arrêté.", "Aguardando a primeira revelação · o cronômetro ainda não está rodando.")
      : `${say("Nur Gesten · Weiter übrig", "Gestures only · skips remaining", "Solo gestos · saltos restantes", "Gestes uniquement · passes restantes", "Só gestos · pulos restantes")}: ${(state.skipLimit ?? 3) - (state.skipsUsed ?? 0)}${state.mode === "team" ? ` · ${state.actorTeamId === "team1" ? "Team 1" : "Team 2"} ${say("rät", "is guessing", "está adivinando", "devine", "está adivinhando")}` : ""}`, "pm-footer");
    this.update();
  }
  update(): void {
    if (!this.timer) return;
    if (this.latest.room?.pausedBy && this.timer.textContent !== "") return;
    const state = (this.latest.game?.state ?? {}) as Partial<PantomimeState>;
    const now = this.client?.getServerTime?.() ?? Date.now();
    const seconds = state.stage === "acting" ? Math.max(0, Math.ceil(((state.finishAt ?? now) - now) / 1000)) : 0;
    const label = state.stage === "ready" ? "—" : state.stage === "review" ? "✓" : `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2,"0")}`;
    if (this.timer.textContent !== label) this.timer.textContent = label;
  }
}
export const hostGame = { id: pantomimeManifest.id, displayName: pantomimeManifest.displayName, sceneKey: pantomimeManifest.hostView, scene: PantomimeHostScene } as const;
