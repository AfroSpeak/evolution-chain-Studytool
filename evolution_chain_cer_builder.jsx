import React, { useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, CheckCircle2, Lock, Unlock, RotateCcw, Sparkles, Trophy } from "lucide-react";

const TOTAL_QUESTIONS = 35;
const CYCLES = 7;
const LETTERS = ["A", "B", "C", "D", "E"];

const cycleOrder = {
  1: [1, 7, 8, 22, 19],
  2: [31, 33, 34, 35, 13],
  3: [4, 9, 12, 18, 32],
  4: [2, 14, 17, 30, 15],
  5: [10, 11, 5, 26, 27],
  6: [3, 20, 23, 24, 28],
  7: [6, 21, 25, 29, 16],
};

const correct = {
  1: "B", 7: "C", 8: "A", 22: "B", 19: "C",
  31: "C", 33: "D", 34: "B", 35: "C", 13: "A",
  4: "C", 9: "B", 12: "D", 18: "B", 32: "C",
  2: "C", 14: "B", 17: "C", 30: "C", 15: "C",
  10: "B", 11: "C", 5: "A", 26: "C", 27: "B",
  3: "B", 20: "B", 23: "B", 24: "B", 28: "B",
  6: "B", 21: "B", 25: "C", 29: "A", 16: "A",
};

const reasoningConceptMap = {
  19: "selection",
  13: "variation",
  32: "molecular",
  15: "structure",
  27: "patterns",
  28: "speciation",
  16: "species",
};

const validTransitions = {
  selection: "variation",
  variation: "molecular",
  molecular: "structure",
  structure: "patterns",
  patterns: "speciation",
  speciation: "species",
};

const conceptLabels = {
  1: "Natural Selection",
  2: "Variation & Genetics",
  3: "Molecular Evidence",
  4: "Structural Evidence",
  5: "Fossils & Patterns",
  6: "Speciation",
  7: "Species & Gene Flow",
};

const questionRoles = {
  1: "claim", 7: "evidence", 8: "evidence", 22: "evidence", 19: "reasoning",
  31: "claim", 33: "evidence", 34: "evidence", 35: "evidence", 13: "reasoning",
  4: "claim", 9: "evidence", 12: "evidence", 18: "evidence", 32: "reasoning",
  2: "claim", 14: "evidence", 17: "evidence", 30: "evidence", 15: "reasoning",
  10: "claim", 11: "evidence", 5: "evidence", 26: "evidence", 27: "reasoning",
  3: "claim", 20: "evidence", 23: "evidence", 24: "evidence", 28: "reasoning",
  6: "claim", 21: "evidence", 25: "evidence", 29: "evidence", 16: "reasoning",
};

const componentBank = { /* full bank */ };
componentBank[1] = { A: "Traits change because environments affect individuals.", B: "Populations evolve through natural selection.", C: "Organisms develop traits they need during their lifetime.", D: "Environmental pressure causes every individual to adapt in the same way over time.", E: "Mutations appear and spread automatically in populations." };
componentBank[7] = { A: "Mutations can move between individuals after they appear.", B: "New traits are learned and passed to offspring.", C: "Individuals with advantageous traits leave more offspring.", D: "Populations tend to improve traits because they need them.", E: "When environments change, all organisms gain the same mutation." };
componentBank[8] = { A: "Medium traits can be favored when extremes are selected against.", B: "The smallest individuals always survive best in predator-prey systems.", C: "Traits become more common when they are rare.", D: "Selection always favors the largest individuals in a population.", E: "Body size has no effect on survival when predators are present." };
componentBank[22] = { A: "Organisms change traits because they try to adapt to their environment.", B: "Traits that increase access to resources can increase reproductive success.", C: "Environmental changes directly rewrite DNA in individuals.", D: "Individuals stop reproducing if they cannot compete for resources.", E: "Traits that improve survival are automatically passed to all offspring." };
componentBank[19] = { A: "Pollution causes mutations to stop in affected populations.", B: "Resistant traits appear because environments directly create them in organisms.", C: "Natural selection can increase the frequency of advantageous alleles in a population.", D: "All individuals in a population respond the same way to environmental stress.", E: "Organisms without useful traits are immediately removed from the population." };
componentBank[31] = { A: "Traits change because organisms use them more.", B: "New traits appear when environments demand them.", C: "Genetic variation comes from mutations in DNA.", D: "All organisms develop the same traits over time.", E: "Reproduction creates completely new traits each generation." };
componentBank[33] = { A: "Body cells and gametes contain the same number of chromosomes.", B: "Gametes always contain random chromosome numbers.", C: "Chromosomes double during reproduction.", D: "Gametes have half the chromosome number of body cells.", E: "Chromosome number is not related to reproduction." };
componentBank[34] = { A: "Chromosomes are made mostly of proteins and lipids.", B: "DNA stores genetic information in chromosomes.", C: "Water carries genetic traits through cells.", D: "Sugars determine inherited characteristics.", E: "RNA replaces DNA in most organisms." };
componentBank[35] = { A: "Dominant traits require two dominant alleles.", B: "Traits appear randomly in offspring.", C: "Recessive traits require two recessive alleles.", D: "Chromosomes determine which traits exist.", E: "All traits are expressed equally." };
componentBank[13] = { A: "Natural selection requires genetic variation within a population.", B: "Evolution occurs even when all individuals are identical.", C: "Traits do not need to vary for selection to occur.", D: "Mutations are unrelated to evolution.", E: "Survival happens independently of inherited traits." };
componentBank[4] = { A: "Organisms that live in the same place are closely related.", B: "Similar traits always indicate close evolutionary relationships.", C: "Genetic similarity is the strongest evidence of relatedness.", D: "Animals with similar behaviors must share a recent ancestor.", E: "Lifespan determines how closely species are related." };
componentBank[9] = { A: "Species that share habitats are usually closely related.", B: "DNA sequences can be compared to determine relatedness.", C: "Nest structure determines evolutionary history.", D: "Diet provides the strongest evidence of ancestry.", E: "Geographic range proves evolutionary relationships." };
componentBank[12] = { A: "Protein differences cannot be used to compare species.", B: "More amino acid differences indicate closer relationships.", C: "Amino acid sequences vary randomly between species.", D: "Fewer amino acid differences suggest closer evolutionary relationships.", E: "All species have identical protein sequences." };
componentBank[18] = { A: "Species with the largest size difference are most closely related.", B: "The organism with the fewest protein differences is most closely related.", C: "Molecular comparisons are not useful for determining ancestry.", D: "The most common species is usually the closest relative.", E: "Evolutionary relationships are based only on physical traits." };
componentBank[32] = { A: "Species with similar habitats are more closely related.", B: "DNA differences do not affect evolutionary relationships.", C: "Fewer DNA differences indicate a more recent common ancestor.", D: "All species with similar DNA are identical.", E: "Time alone determines evolutionary relationships." };
componentBank[2] = { A: "Structures that look alike always have the same function.", B: "Similar environments create identical structures in all organisms.", C: "Homologous structures provide evidence of common ancestry.", D: "Organisms with similar limbs must live in the same habitat.", E: "Body structures develop randomly over time." };
componentBank[14] = { A: "Cave fish are developing better vision over time.", B: "Reduced or nonfunctional structures can be inherited from ancestors.", C: "Traits disappear immediately when they are not used.", D: "All organisms improve traits to match their environment.", E: "Extra DNA causes structures to shrink." };
componentBank[17] = { A: "Genes that no longer function are removed from populations quickly.", B: "Organisms only keep genes that are currently useful.", C: "Mutated genes can still be passed down from ancestors.", D: "Genes change purpose every generation.", E: "Environmental conditions store genetic information." };
componentBank[30] = { A: "Vestigial structures are newly forming features.", B: "Structures only found in embryos are vestigial.", C: "Vestigial structures are reduced features inherited from ancestors.", D: "Injuries cause vestigial traits.", E: "Vestigial traits are used only for reproduction." };
componentBank[15] = { A: "Diet and habitat provide the strongest evidence of relatedness.", B: "Body size determines evolutionary relationships.", C: "Gene sequences and inherited structures together provide strong evidence of common ancestry.", D: "Behavior is the most reliable indicator of ancestry.", E: "All organisms with similar traits are closely related." };
componentBank[10] = { A: "Fossils only show where organisms lived.", B: "Transitional fossils provide evidence of evolutionary change over time.", C: "Fossils prove all organisms existed at the same time.", D: "Fossils only reveal the age of individual organisms.", E: "Fossils show how long species survive without changing." };
componentBank[11] = { A: "The top layer contains the oldest fossils.", B: "Fossils are randomly distributed across layers.", C: "The oldest fossils are found in the deepest undisturbed layers.", D: "All fossils appear in the same layer.", E: "Younger layers contain earlier species." };
componentBank[5] = { A: "Organisms with similar embryos may share a common ancestor.", B: "Embryos determine adult behavior.", C: "Similar embryos prove identical species.", D: "Diet influences embryo development.", E: "All embryos develop the same structures." };
componentBank[26] = { A: "Similar habitats indicate close relationships.", B: "Behavior determines ancestry.", C: "DNA and protein similarities can support common ancestry.", D: "Geographic location determines ancestry.", E: "Body size determines evolutionary relationships." };
componentBank[27] = { A: "Species that look alike always share a recent common ancestor.", B: "Similar traits can evolve independently in similar environments.", C: "All species with similar structures have identical DNA.", D: "Environmental conditions eliminate genetic differences.", E: "Evolution produces identical outcomes in all populations." };
componentBank[3] = { A: "Environmental changes cause all organisms to evolve in the same way.", B: "Populations that are separated can eventually become different species.", C: "Species remain the same unless they go extinct.", D: "Organisms change only when new predators appear.", E: "Developmental stages determine whether speciation occurs." };
componentBank[20] = { A: "Differences in prey type indicate geographic isolation.", B: "A physical barrier separating populations limits interaction.", C: "Temperature differences always lead to new species.", D: "Protein differences alone prove isolation.", E: "Embryo development determines geographic separation." };
componentBank[23] = { A: "Populations in the same environment evolve at the same rate.", B: "Isolation combined with different selection pressures can cause divergence.", C: "Mutation stops when populations are separated.", D: "Equal survival prevents evolutionary change.", E: "DNA remains identical across isolated populations." };
componentBank[24] = { A: "Island environments eliminate genetic variation.", B: "Geographic isolation can reduce gene flow between populations.", C: "All island species evolve into new species immediately.", D: "Water barriers increase reproduction rates.", E: "Chromosome changes occur only on islands." };
componentBank[28] = { A: "Movement of individuals between areas is the same as gene flow.", B: "Gene flow occurs when alleles are transferred through reproduction between populations.", C: "Mutation is the only factor that determines whether populations diverge.", D: "Environments directly control which genes are passed on.", E: "Populations stop evolving when separated." };
componentBank[6] = { A: "Organisms in the same habitat are always the same species.", B: "Species are groups that can produce fertile offspring.", C: "Similar appearance defines species.", D: "Diet determines species classification.", E: "Behavior alone defines species boundaries." };
componentBank[21] = { A: "Comparing color patterns is the best way to determine relatedness.", B: "Comparing DNA sequences can reveal reproductive isolation.", C: "Rainfall patterns determine species boundaries.", D: "Mountain height determines whether populations are related.", E: "Prey size explains reproductive isolation." };
componentBank[25] = { A: "Species in the same location are closely related.", B: "Shared physical traits always indicate close ancestry.", C: "Classification into the same genus indicates close evolutionary relationship.", D: "Diet determines how species are related.", E: "Body size determines ancestry." };
componentBank[29] = { A: "Continuous gene flow keeps populations genetically connected.", B: "Gene flow always causes new species to form.", C: "Populations stop evolving when gene flow occurs.", D: "Gene flow eliminates all variation.", E: "Populations become identical in all traits when gene flow continues." };
componentBank[16] = { A: "Rapid reproduction can increase the rate of evolutionary change.", B: "Evolution occurs only in organisms with many chromosomes.", C: "Mutation stops when populations grow quickly.", D: "Inheritance does not affect population change.", E: "Selection is unrelated to reproduction." };

function buildComponent(q, answer) {
  if (!answer || !componentBank[q]?.[answer]) return null;
  return { id: `${q}-${answer}`, q, answer, text: componentBank[q][answer], role: questionRoles[q] };
}

function DraggableComponent({ item, onDragStart, newlyUnlocked, disabled, onAddToClaim, onAddToEvidence, onAddToReasoning }) {
  return (
    <AnimatePresence>
      <motion.div
        layout
        initial={newlyUnlocked ? { opacity: 0, y: 12, scale: 0.96 } : false}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.28 }}
        draggable={!disabled}
        onDragStart={(e) => !disabled && onDragStart(e, item)}
        onDragEnd={() => onDragStart(null, null)}
        className={`rounded-xl border bg-white p-3 shadow-sm ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-grab active:cursor-grabbing"} ${newlyUnlocked ? "ring-2 ring-emerald-300" : ""}`}
      >
        <div className="mb-2 flex items-center gap-2">
          <Badge variant="outline">Q{item.q}</Badge>
          <Badge>{item.answer}</Badge>
          {newlyUnlocked && <Badge className="gap-1"><Sparkles className="h-3 w-3" />New</Badge>}
        </div>
        <div className="text-sm leading-snug">{item.text}</div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" variant="outline" disabled={disabled} onClick={() => onAddToClaim(item)}>Claim</Button>
          <Button size="sm" variant="outline" disabled={disabled} onClick={() => onAddToEvidence(item)}>Evidence</Button>
          <Button size="sm" variant="outline" disabled={disabled} onClick={() => onAddToReasoning(item)}>Reasoning</Button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

function DropBox({ title, children, onDrop, subtle = false, disabled = false }) {
  return (
    <div
      onDragOver={(e) => !disabled && e.preventDefault()}
      onDrop={(e) => !disabled && onDrop(e)}
      className={`min-h-[140px] rounded-2xl border-2 border-dashed p-4 ${subtle ? "bg-slate-50" : "bg-white"} ${disabled ? "opacity-50" : ""}`}
    >
      <div className="mb-3 font-medium">{title}</div>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function getCycleForQuestion(q) {
  for (const [cycle, qs] of Object.entries(cycleOrder)) {
    if (qs.includes(q)) return Number(cycle);
  }
  return null;
}

export default function EvolutionChainCERBuilder() {
  const [mode, setMode] = useState("normal");
  const [answers, setAnswers] = useState(Object.fromEntries(Array.from({ length: TOTAL_QUESTIONS }, (_, i) => [i + 1, ""])));
  const [feedback, setFeedback] = useState({});
  const [dragItem, setDragItem] = useState(null);
  const [placements, setPlacements] = useState(Object.fromEntries(Array.from({ length: CYCLES }, (_, i) => [i + 1, { claim: null, evidence: [], reasoning: null }])));
  const [attempts, setAttempts] = useState(Object.fromEntries(Array.from({ length: CYCLES }, (_, i) => [i + 1, 0])));
  const [lastAvailableIds, setLastAvailableIds] = useState([]);
  const [showNewIds, setShowNewIds] = useState([]);
  const revealTimerRef = useRef(null);

  const available = useMemo(() => {
    const out = {};
    for (let cycle = 1; cycle <= CYCLES; cycle++) {
      out[cycle] = cycleOrder[cycle].map((q) => buildComponent(q, answers[q])).filter(Boolean);
    }
    return out;
  }, [answers]);

  const currentAvailableIds = useMemo(() => Object.values(available).flat().map((x) => x.id), [available]);

  const dynamicCycleStatus = useMemo(() => {
    const status = {};
    let prevAllGood = true;
    for (let cycle = 1; cycle <= CYCLES; cycle++) {
      const fb = feedback[cycle];
      const complete = !!fb?.overall;
      const accessible = mode === "normal" ? true : prevAllGood;
      status[cycle] = { complete, accessible };
      prevAllGood = prevAllGood && complete;
    }
    return status;
  }, [feedback, mode]);

  const allComplete = useMemo(() => Array.from({ length: CYCLES }, (_, i) => i + 1).every((cycle) => feedback[cycle]?.overall), [feedback]);

  const usedComponentIds = useMemo(() => {
    const ids = new Set();
    Object.values(placements).forEach((p) => {
      if (p.claim) ids.add(p.claim.id);
      if (p.reasoning) ids.add(p.reasoning.id);
      p.evidence.forEach((e) => ids.add(e.id));
    });
    return ids;
  }, [placements]);

  function invalidateFromCycle(startCycle) {
    setFeedback((prev) => {
      const next = { ...prev };
      for (let cycle = startCycle; cycle <= CYCLES; cycle++) delete next[cycle];
      return next;
    });
  }

  function registerReveal(nextIds) {
    const newIds = nextIds.filter((id) => !lastAvailableIds.includes(id));
    setShowNewIds(newIds);
    setLastAvailableIds(nextIds);
    if (revealTimerRef.current) window.clearTimeout(revealTimerRef.current);
    if (newIds.length) {
      revealTimerRef.current = window.setTimeout(() => setShowNewIds([]), 1200);
    }
  }

  function setAns(q, v) {
    const up = v.toUpperCase();
    if (up === "" || LETTERS.includes(up)) {
      const cycle = getCycleForQuestion(q);
      const nextAnswers = { ...answers, [q]: up };
      setAnswers(nextAnswers);
      if (cycle) invalidateFromCycle(cycle);
      const nextAvailable = Object.values(cycleOrder).flat().map((qq) => buildComponent(qq, nextAnswers[qq])).filter(Boolean).map((x) => x.id);
      registerReveal(nextAvailable);
    }
  }

  function onDragStart(e, item) {
    setDragItem(item);
    if (e && item) e.dataTransfer.setData("text/plain", JSON.stringify(item));
  }

  function readDragged(e) {
    try {
      const data = e?.dataTransfer?.getData("text/plain");
      return data ? JSON.parse(data) : dragItem;
    } catch {
      return dragItem;
    }
  }

  function atomicPlace(cycle, targetSlot, item) {
    let affectedCycles = new Set([cycle]);
    setPlacements((prev) => {
      const next = { ...prev };
      for (let c = 1; c <= CYCLES; c++) {
        const p = next[c];
        const hadClaim = p.claim?.id === item.id;
        const hadReasoning = p.reasoning?.id === item.id;
        const hadEvidence = p.evidence.some((e) => e.id === item.id);
        if (hadClaim || hadReasoning || hadEvidence) affectedCycles.add(c);
        next[c] = {
          claim: hadClaim ? null : p.claim,
          reasoning: hadReasoning ? null : p.reasoning,
          evidence: p.evidence.filter((e) => e.id !== item.id),
        };
      }
      if (targetSlot === "claim") next[cycle].claim = item;
      if (targetSlot === "reasoning") next[cycle].reasoning = item;
      if (targetSlot === "evidence" && next[cycle].evidence.length < 3) next[cycle].evidence = [...next[cycle].evidence, item];
      return next;
    });
    invalidateFromCycle(Math.min(...affectedCycles));
    setDragItem(null);
  }

  function placeClaim(e, cycle) { const item = readDragged(e); if (!item) return; atomicPlace(cycle, "claim", item); }
  function placeReasoning(e, cycle) { const item = readDragged(e); if (!item) return; atomicPlace(cycle, "reasoning", item); }
  function placeEvidence(e, cycle) { const item = readDragged(e); if (!item) return; atomicPlace(cycle, "evidence", item); }
  function addToClaim(cycle, item) { atomicPlace(cycle, "claim", item); }
  function addToEvidence(cycle, item) { atomicPlace(cycle, "evidence", item); }
  function addToReasoning(cycle, item) { atomicPlace(cycle, "reasoning", item); }

  function removePlaced(cycle, slot, index = null) {
    setPlacements((prev) => {
      const next = { ...prev };
      if (slot === "evidence") next[cycle] = { ...next[cycle], evidence: next[cycle].evidence.filter((_, i) => i !== index) };
      else next[cycle] = { ...next[cycle], [slot]: null };
      return next;
    });
    invalidateFromCycle(cycle);
  }

  function validateCER(cycle) {
    const qs = cycleOrder[cycle];
    const placed = placements[cycle];
    const user = qs.map((q) => answers[q]);
    const truth = qs.map((q) => correct[q]);
    const result = { claim: true, evidence: true, reasoning: true, structure: true, chain: true, overall: true, unattempted: false };

    if (user.some((a) => !a)) {
      result.unattempted = true;
      result.claim = false;
      result.evidence = false;
      result.reasoning = false;
      result.structure = false;
      result.chain = false;
      result.overall = false;
      return result;
    }

    if (user[0] !== truth[0]) result.claim = false;
    for (let i = 1; i <= 3; i++) if (user[i] !== truth[i]) result.evidence = false;
    if (user[4] !== truth[4]) result.reasoning = false;

    const expectedClaimQ = qs[0];
    const expectedEvidenceQs = [qs[1], qs[2], qs[3]].sort((a, b) => a - b);
    const expectedReasoningQ = qs[4];

    const claimPlacedCorrectly = placed.claim?.q === expectedClaimQ;
    const reasoningPlacedCorrectly = placed.reasoning?.q === expectedReasoningQ;
    const evidencePlacedQs = placed.evidence.map((x) => x.q).sort((a, b) => a - b);
    const evidencePlacedCorrectly = JSON.stringify(evidencePlacedQs) === JSON.stringify(expectedEvidenceQs);

    if (!claimPlacedCorrectly) result.claim = false;
    if (!evidencePlacedCorrectly) result.evidence = false;
    if (!reasoningPlacedCorrectly) result.reasoning = false;
    if (!(result.claim && result.evidence && result.reasoning)) result.structure = false;

    if (cycle > 1) {
      const prevReasoningQ = cycleOrder[cycle - 1][4];
      const currentReasoningQ = cycleOrder[cycle][4];
      const prevUserAnswer = answers[prevReasoningQ];
      const currentUserAnswer = answers[currentReasoningQ];
      const prevCorrect = correct[prevReasoningQ];
      const currentCorrect = correct[currentReasoningQ];
      if (prevUserAnswer !== prevCorrect || currentUserAnswer !== currentCorrect) {
        result.chain = false;
      } else {
        const prevConcept = reasoningConceptMap[prevReasoningQ];
        const currentConcept = reasoningConceptMap[currentReasoningQ];
        if (validTransitions[prevConcept] !== currentConcept) result.chain = false;
      }
    }

    result.overall = result.structure && result.chain;
    return result;
  }

  function checkCycle(cycle) {
    if (!dynamicCycleStatus[cycle].accessible) return;
    setAttempts((p) => ({ ...p, [cycle]: p[cycle] + 1 }));
    const result = validateCER(cycle);
    setFeedback((p) => ({ ...p, [cycle]: result }));
  }

  function reset() {
    setAnswers(Object.fromEntries(Array.from({ length: TOTAL_QUESTIONS }, (_, i) => [i + 1, ""])));
    setFeedback({});
    setDragItem(null);
    setPlacements(Object.fromEntries(Array.from({ length: CYCLES }, (_, i) => [i + 1, { claim: null, evidence: [], reasoning: null }])));
    setAttempts(Object.fromEntries(Array.from({ length: CYCLES }, (_, i) => [i + 1, 0])));
    setLastAvailableIds([]);
    setShowNewIds([]);
    if (revealTimerRef.current) window.clearTimeout(revealTimerRef.current);
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Evolution Chain — Drag, Sort, and Check</CardTitle>
            <CardDescription>Answer choices reveal unlabeled components. Sort them into the right CER boxes and complete the full reasoning chain.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => { setMode("normal"); setFeedback({}); }}>Normal</Button>
              <Button onClick={() => { setMode("hard"); setFeedback({}); }}>Hard</Button>
              <Button onClick={reset} variant="outline"><RotateCcw className="mr-2 h-4 w-4" />Reset</Button>
            </div>
            <div>
              <div className="mb-2 text-sm font-medium">Chain Integrity Meter</div>
              <div className="grid gap-2 md:grid-cols-7">
                {Array.from({ length: CYCLES }, (_, i) => i + 1).map((cycle) => {
                  const fb = feedback[cycle];
                  const accessible = dynamicCycleStatus[cycle].accessible;
                  let status = "bg-slate-200 text-slate-700";
                  if (!accessible) status = "bg-slate-300 text-slate-600";
                  else if (fb?.overall) status = "bg-emerald-500 text-white";
                  else if (fb && !fb.overall) status = fb.chain ? "bg-red-500 text-white" : "bg-amber-500 text-white";
                  return (
                    <div key={cycle} className={`rounded-2xl p-3 text-center text-sm font-medium ${status}`}>
                      <div>Cycle {cycle}</div>
                      <div className="mt-1 text-xs opacity-90">{conceptLabels[cycle]}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>Answer Entry</CardTitle></CardHeader>
            <CardContent className="grid max-h-[80vh] grid-cols-2 gap-2 overflow-auto">
              {Array.from({ length: TOTAL_QUESTIONS }, (_, i) => {
                const q = i + 1;
                const cycle = getCycleForQuestion(q);
                const accessible = cycle ? dynamicCycleStatus[cycle].accessible || mode === "normal" : true;
                return (
                  <motion.div key={q} layout className="rounded border p-2">
                    <div className="flex items-center justify-between gap-2">
                      <span>Q{q}</span>
                      <Input value={answers[q]} onChange={(e) => setAns(q, e.target.value)} className="w-12 text-center" disabled={!accessible} />
                    </div>
                  </motion.div>
                );
              })}
            </CardContent>
          </Card>

          <div className="space-y-4">
            {Array.from({ length: CYCLES }, (_, i) => i + 1).map((cycle) => {
              const fb = feedback[cycle];
              const accessible = dynamicCycleStatus[cycle].accessible;
              const placed = placements[cycle];
              const quality = fb?.overall ? attempts[cycle] === 1 ? { label: "Perfect Build", icon: <Trophy className="h-3.5 w-3.5" /> } : attempts[cycle] <= 3 ? { label: "Revised Success", icon: <Sparkles className="h-3.5 w-3.5" /> } : { label: "Persistent Solver", icon: <Sparkles className="h-3.5 w-3.5" /> } : null;

              return (
                <Card key={cycle} className={!accessible ? "opacity-50" : ""}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      {accessible ? <Unlock className="h-5 w-5" /> : <Lock className="h-5 w-5" />} Cycle {cycle}
                      <Badge variant="outline">{conceptLabels[cycle]}</Badge>
                      {quality && <Badge className="gap-1">{quality.icon}{quality.label}</Badge>}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="mb-2 text-sm font-medium">Revealed components</div>
                      <div className="grid gap-2 md:grid-cols-2">
                        {available[cycle].map((item) => (
                          <DraggableComponent
                            key={item.id}
                            item={item}
                            onDragStart={onDragStart}
                            newlyUnlocked={showNewIds.includes(item.id)}
                            disabled={!accessible || usedComponentIds.has(item.id)}
                            onAddToClaim={(it) => addToClaim(cycle, it)}
                            onAddToEvidence={(it) => addToEvidence(cycle, it)}
                            onAddToReasoning={(it) => addToReasoning(cycle, it)}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="grid gap-3 lg:grid-cols-3">
                      <DropBox title="Claim" onDrop={(e) => placeClaim(e, cycle)} disabled={!accessible}>
                        {placed.claim ? (
                          <div className="rounded-xl border bg-white p-3">
                            <div className="mb-2 flex items-center justify-between"><div className="flex gap-2"><Badge variant="outline">Q{placed.claim.q}</Badge><Badge>{placed.claim.answer}</Badge></div><Button size="sm" variant="ghost" onClick={() => removePlaced(cycle, "claim")}>Remove</Button></div>
                            <div className="text-sm">{placed.claim.text}</div>
                          </div>
                        ) : <div className="text-sm text-slate-500">Drag one revealed component here, or use the add buttons.</div>}
                      </DropBox>

                      <DropBox title="Evidence (3)" onDrop={(e) => placeEvidence(e, cycle)} subtle disabled={!accessible}>
                        {placed.evidence.length ? placed.evidence.map((item, idx) => (
                          <div key={`${item.id}-${idx}`} className="rounded-xl border bg-white p-3">
                            <div className="mb-2 flex items-center justify-between"><div className="flex gap-2"><Badge variant="outline">Q{item.q}</Badge><Badge>{item.answer}</Badge></div><Button size="sm" variant="ghost" onClick={() => removePlaced(cycle, "evidence", idx)}>Remove</Button></div>
                            <div className="text-sm">{item.text}</div>
                          </div>
                        )) : <div className="text-sm text-slate-500">Drag three revealed components here, or use the add buttons.</div>}
                      </DropBox>

                      <DropBox title="Reasoning" onDrop={(e) => placeReasoning(e, cycle)} disabled={!accessible}>
                        {placed.reasoning ? (
                          <div className="rounded-xl border bg-white p-3">
                            <div className="mb-2 flex items-center justify-between"><div className="flex gap-2"><Badge variant="outline">Q{placed.reasoning.q}</Badge><Badge>{placed.reasoning.answer}</Badge></div><Button size="sm" variant="ghost" onClick={() => removePlaced(cycle, "reasoning")}>Remove</Button></div>
                            <div className="text-sm">{placed.reasoning.text}</div>
                          </div>
                        ) : <div className="text-sm text-slate-500">Drag one revealed component here, or use the add buttons.</div>}
                      </DropBox>
                    </div>

                    <Button disabled={!accessible} onClick={() => checkCycle(cycle)}>Check Cycle</Button>

                    {fb && (
                      <div className="space-y-2">
                        {fb.unattempted && <div className="text-orange-600">Complete all five answers before checking.</div>}
                        {!fb.unattempted && !fb.overall && <div className="flex items-center gap-2 text-red-600"><AlertCircle className="h-4 w-4" /> Incorrect</div>}
                        {mode === "normal" && !fb.unattempted && (
                          <>
                            <div className={fb.claim ? "text-green-600" : "text-red-600"}>Claim</div>
                            <div className={fb.evidence ? "text-green-600" : "text-red-600"}>Evidence</div>
                            <div className={fb.reasoning ? "text-green-600" : "text-red-600"}>Reasoning</div>
                          </>
                        )}
                        {mode === "hard" && !fb.unattempted && !fb.chain && <div className="text-orange-600">Reasoning chain broken</div>}
                        {fb.overall && <div className="flex items-center gap-2 text-green-600"><CheckCircle2 className="h-4 w-4" /> Cycle Complete</div>}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}

            {allComplete && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                <Card className="border-emerald-300 bg-emerald-50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Trophy className="h-5 w-5" /> Full Evolution Chain Complete</CardTitle>
                    <CardDescription>You assembled the entire sequence of scientific thinking across all 7 cycles.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {Array.from({ length: CYCLES }, (_, i) => i + 1).map((cycle) => {
                      const placed = placements[cycle];
                      return (
                        <div key={cycle} className="rounded-xl border bg-white p-4">
                          <div className="mb-2 flex items-center gap-2"><Badge>Cycle {cycle}</Badge><Badge variant="outline">{conceptLabels[cycle]}</Badge></div>
                          <div className="text-sm"><strong>Claim:</strong> {placed.claim?.text || "—"}</div>
                          <div className="mt-2 text-sm"><strong>Evidence:</strong><ul className="ml-5 list-disc">{placed.evidence.map((e) => <li key={e.id}>{e.text}</li>)}</ul></div>
                          <div className="mt-2 text-sm"><strong>Reasoning:</strong> {placed.reasoning?.text || "—"}</div>
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
