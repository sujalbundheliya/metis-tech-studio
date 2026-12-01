"use client";

import { useReducer } from "react";
import { demoReducer, initialState, scenarios } from "@/lib/hvac-demo";

const button = "min-h-11 border border-white/20 px-4 py-3 text-sm text-white transition hover:border-cyan-300 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300";
const panel = "min-w-0 border border-white/15 bg-[#0a1420] p-5 sm:p-7";

export function HvacDemo() {
  const [state, dispatch] = useReducer(demoReducer, undefined, () => initialState());
  const canApprove = state.status === "Awaiting staff approval" && !!state.draft.trim() && !state.stopped;
  return <div className="space-y-7">
    <div className="border-l-2 border-cyan-300 bg-cyan-300/5 p-5 text-sm leading-6 text-venice-200">
      <strong className="text-white">A working simulation, using fictional data.</strong> Everything stays in this page. CRM updates, calendar events and deliveries are simulated. Replies use a template, with no live AI or n8n connection. Reset or reload to clear the session.
    </div>
    <div className="flex flex-wrap items-end justify-between gap-5">
      <div><p className="t-label text-cyan-300">01 / Choose an inquiry</p><h2 className="t-h3 mt-3 text-white">See what happens when the process gets messy.</h2></div>
      <button className={button} onClick={() => dispatch({ type: "reset", scenario: state.scenario })}>Reset demo</button>
    </div>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Inquiry scenarios">
      {scenarios.map((scenario, i) => <button key={scenario.id} aria-pressed={state.scenario.id === scenario.id} className={`min-h-28 border p-4 text-left transition focus-visible:outline-2 focus-visible:outline-cyan-300 ${state.scenario.id === scenario.id ? "border-cyan-300 bg-cyan-300/10" : "border-white/15 hover:border-white/40"}`} onClick={() => dispatch({ type: "reset", scenario })}>
        <span className="t-label text-venice-300">0{i + 1}</span><span className="mt-2 block text-base font-medium text-white">{scenario.title}</span><span className="mt-2 block text-sm leading-5 text-venice-200/75">{scenario.description}</span>
      </button>)}
    </div>
    <div className="grid items-start gap-5 lg:grid-cols-2">
      <section className={panel} aria-labelledby="inquiry-title">
        <p className="t-label text-cyan-300">02 / Intake</p><h2 id="inquiry-title" className="t-h3 mt-3 text-white">One request. One record.</h2>
        <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-5 gap-y-4 text-sm">
          <dt className="text-venice-300">Request</dt><dd className="text-white">DEMO-001</dd><dt className="text-venice-300">Customer</dt><dd className="text-white">Alex Example (fictional)</dd><dt className="text-venice-300">Email</dt><dd className="break-all text-white">{state.scenario.contact || "Missing"}</dd><dt className="text-venice-300">Postcode</dt><dd className="text-white">{state.scenario.postcode || "Missing"}</dd><dt className="text-venice-300">Service</dt><dd className="text-white">AC maintenance</dd>
        </dl>
        <p className="mt-6 border-l border-white/25 pl-4 text-base leading-7 text-venice-200">{state.scenario.message}</p>
        <p className="mt-5 text-sm leading-6 text-venice-300">Example Air is a fictional business. Configured demo service area: 75001 and 75002. No business availability or prices are assumed.</p>
        <div className="mt-6 flex flex-wrap gap-3"><button className={`${button} border-cyan-300 bg-cyan-300/10`} onClick={() => dispatch({ type: "run" })}>{state.processed ? "Replay same request" : "Run inquiry"}</button>{state.status === "CRM retry pending" && <button className={button} onClick={() => dispatch({ type: "retry" })}>Retry CRM ({state.retries}/2)</button>}</div>
      </section>
      <section className={panel} aria-labelledby="review-title">
        <p className="t-label text-cyan-300">03 / Staff review</p><h2 id="review-title" className="t-h3 mt-3 text-white">Keep a person in control.</h2>
        <div className="mt-5 border border-cyan-300/25 bg-cyan-300/5 p-4" role="status" aria-live="polite"><p className="text-sm text-venice-300">Current state</p><p className="mt-1 font-medium text-white">{state.status}</p></div>
        <label htmlFor="reply-draft" className="mt-6 block text-sm text-venice-200">Reply draft · editable before approval</label>
        <textarea id="reply-draft" value={state.draft} disabled={!canApprove && state.status !== "Awaiting staff approval"} onChange={e => dispatch({ type: "edit", text: e.target.value })} placeholder="Run an inquiry to prepare a draft." rows={6} className="mt-2 w-full resize-y border border-white/20 bg-[#060c16] p-4 text-base leading-7 text-white placeholder:text-venice-300/65 focus:outline-2 focus:outline-cyan-300 disabled:opacity-70" />
        <div className="mt-4 flex flex-wrap gap-3"><button className={button} disabled={!canApprove} onClick={() => dispatch({ type: "approve" })}>Approve reply · simulate delivery</button><button className={button} disabled={!state.approved || state.stopped} onClick={() => dispatch({ type: "book" })}>Request demo slot</button></div>
        <p className="mt-4 text-sm text-venice-300">{state.bookingId ? `Simulated event: ${state.bookingId}. No real calendar was changed.` : "A requested time becomes a simulated booking only after the availability check succeeds."}</p>
      </section>
      <section className={panel} aria-labelledby="followup-title"><p className="t-label text-cyan-300">04 / Follow-up</p><h2 id="followup-title" className="t-h3 mt-3 text-white">Follow through. Know when to stop.</h2><p className="mt-5 text-base text-venice-200" role="status">{state.followUp}</p>{state.followUp === "Draft ready for staff review" && <p className="mt-4 border-l border-cyan-300 pl-4 text-sm leading-6 text-venice-200">Follow-up draft: Hi Alex, would you still like our team to review a maintenance visit? No time has been reserved. Staff review is required before sending.</p>}
        <div className="mt-6 flex flex-wrap gap-3"><button className={button} disabled={!state.approved || state.stopped || state.followUp !== "Due after 1 simulated day"} onClick={() => dispatch({ type: "advance" })}>Advance 1 demo day</button><button className={button} disabled={!state.leadCount || state.stopped} onClick={() => dispatch({ type: "reply" })}>Simulate customer reply</button><button className={button} disabled={!state.leadCount || state.stopped} onClick={() => dispatch({ type: "optout" })}>Simulate opt-out</button></div>
      </section>
      <section className={panel} aria-labelledby="events-title"><div className="flex flex-wrap justify-between gap-4"><div><p className="t-label text-cyan-300">05 / Event trail</p><h2 id="events-title" className="t-h3 mt-3 text-white">Every decision is visible.</h2></div><div className="text-right text-sm text-venice-300"><p>Lead records: <strong className="text-white">{state.leadCount}</strong></p><p>Staff notifications: <strong className="text-white">{state.notificationCount}</strong></p><p>Real messages sent: <strong className="text-white">0</strong></p></div></div>
        <ol className="mt-6 max-h-96 space-y-4 overflow-y-auto" aria-label="Simulated events">{state.logs.length ? state.logs.map((event, i) => <li key={i} className="border-t border-white/10 pt-3 text-sm leading-6 text-venice-200"><span className="mr-3 font-mono text-xs text-cyan-300">T+{String(i).padStart(2, "0")}s</span>{event}</li>) : <li className="text-sm text-venice-300">Run a scenario to see its decision trail. Timestamps show simulated event order, not measured performance.</li>}</ol>
      </section>
    </div>
    <div className="border-t border-white/15 pt-6 text-sm leading-7 text-venice-300"><strong className="text-white">From simulation to a connected pilot:</strong> n8n would connect your inquiry form, CRM and calendar through APIs. A live pilot needs your service rules, sandbox access, delivery permissions and integration testing. This demo shows behavior; it does not prove conversion gains or production reliability.</div>
  </div>;
}
