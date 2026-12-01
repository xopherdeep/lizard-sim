import React from 'react';
import { REPTILE_FACTS } from '../data/lizards';
import { X, BookOpen, Sun, Flame, Shield, Eye, Bug } from 'lucide-react';

interface EncyclopediaModalProps {
  onClose: () => void;
}

export const EncyclopediaModal: React.FC<EncyclopediaModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-lg flex items-center justify-center p-4 sm:p-6 text-slate-100 overflow-y-auto">
      <div className="max-w-3xl w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6 my-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-white">Reptile Biology Encyclopedia</h2>
              <p className="text-xs text-slate-400">Scientific Facts & Ectotherm Physiology Guide</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Fact Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto pr-1">
          {REPTILE_FACTS.map((fact, i) => {
            let IconComponent = Sun;
            if (fact.category === 'thermoregulation') IconComponent = Flame;
            if (fact.category === 'defense') IconComponent = Shield;
            if (fact.category === 'anatomy') IconComponent = Eye;
            if (fact.category === 'diet') IconComponent = Bug;

            return (
              <div
                key={i}
                className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 hover:border-slate-700 transition-all space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
                      <IconComponent className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-semibold text-amber-300 uppercase tracking-wider">
                      {fact.category}
                    </span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                    {fact.species}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-white">{fact.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{fact.fact}</p>
              </div>
            );
          })}
        </div>

        {/* Close CTA */}
        <div className="pt-2 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition-all cursor-pointer"
          >
            Close Guide
          </button>
        </div>
      </div>
    </div>
  );
};
