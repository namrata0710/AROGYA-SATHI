import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { mockHealthTopics } from '../data/mockData';
import type { HealthTopic } from '../types';
import { Search, BookOpen, ArrowRight } from 'lucide-react';
import { HealthArticleModal } from '../components/HealthArticleModal';

export const HealthLibraryPage: React.FC = () => {
  const { language, t } = useLanguage();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<HealthTopic | null>(null);

  const filteredTopics = mockHealthTopics.filter((topic) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;

    const title = (topic.title[language] || topic.title.en).toLowerCase();
    const desc = (topic.description[language] || topic.description.en).toLowerCase();
    return title.includes(q) || desc.includes(q);
  });

  return (
    <div className="container mx-auto px-4 max-w-6xl space-y-8 py-6">
      {/* Page Header */}
      <div className="space-y-2 border-b border-teal-100 pb-4">
        <h1 className="text-3xl sm:text-4xl font-black text-teal-950 flex items-center gap-3">
          <BookOpen className="w-8 h-8 text-amber-500" /> {t('libraryHeading')}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 font-medium">
          {t('librarySubheading')}
        </p>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 sm:p-6 rounded-3xl border border-slate-200 shadow-soft">
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('searchLibraryPlaceholder')}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-11 pr-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-teal-500 transition-all"
          />
        </div>
      </div>

      {/* Topic Cards Grid */}
      {filteredTopics.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-3">
          <BookOpen className="w-12 h-12 text-slate-300 mx-auto stroke-[1.5]" />
          <p className="font-extrabold text-lg text-slate-700">{t('noLibraryFound')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredTopics.map((topic) => {
            const titleText = topic.title[language] || topic.title.en;
            const descText = topic.description[language] || topic.description.en;

            return (
              <div
                key={topic.id}
                onClick={() => setSelectedTopic(topic)}
                className="bg-white rounded-3xl p-6 border border-slate-200 shadow-soft hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer flex flex-col justify-between space-y-4 group"
              >
                <div className="space-y-3">
                  <div className="w-14 h-14 bg-teal-50 border border-teal-100 rounded-2xl flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                    {topic.icon}
                  </div>

                  <span className="inline-block bg-amber-100 text-amber-900 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
                    {topic.category}
                  </span>

                  <h3 className="font-black text-lg text-slate-900 group-hover:text-teal-800 transition-colors leading-snug">
                    {titleText}
                  </h3>

                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                    {descText}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-black text-teal-800">
                  <span>{t('btnReadMore')}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Health Article Modal */}
      {selectedTopic && (
        <HealthArticleModal topic={selectedTopic} onClose={() => setSelectedTopic(null)} />
      )}
    </div>
  );
};
