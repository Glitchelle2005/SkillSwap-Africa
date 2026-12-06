import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { extractErrorMessage } from '../api/client';
import { skillsApi } from '../api/services';
import { useToast } from '../context/ToastContext';
import { Skill } from '../types';
import { SkillChip } from './SkillChip';

interface SkillMultiSelectProps {
  label: string;
  helperText?: string;
  selectedIds: number[];
  onChange: (ids: number[]) => void;
  variant?: 'offered' | 'wanted';
  excludeIds?: number[];
}

export function SkillMultiSelect({
  label,
  helperText,
  selectedIds,
  onChange,
  variant = 'offered',
  excludeIds = [],
}: SkillMultiSelectProps) {
  const [search, setSearch] = useState('');
  const [newCategory, setNewCategory] = useState('Web Development');
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: skills = [], isLoading } = useQuery({
    queryKey: ['skills'],
    queryFn: () => skillsApi.list(),
  });

  const createSkillMutation = useMutation({
    mutationFn: (payload: { name: string; category: string }) => skillsApi.create(payload),
    onSuccess: (created) => {
      queryClient.setQueryData<Skill[]>(['skills'], (old = []) => [...old, created]);
      onChange([...selectedIds, created.id]);
      setSearch('');
      showToast(`Added "${created.name}" to skills`, 'success');
    },
    onError: (err) => {
      showToast(extractErrorMessage(err, 'Could not add skill'), 'error');
    },
  });

  const selectedSkills = useMemo(
    () => skills.filter((s) => selectedIds.includes(s.id)),
    [skills, selectedIds],
  );

  const filteredSkills = useMemo(() => {
    const q = search.trim().toLowerCase();
    return skills.filter((s) => {
      if (excludeIds.includes(s.id)) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        (s.category && s.category.toLowerCase().includes(q))
      );
    });
  }, [skills, search, excludeIds]);

  const exactMatchExists = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return skills.some((s) => s.name.toLowerCase() === q);
  }, [skills, search]);

  const toggleSkill = (id: number) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((item) => item !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  const grouped = useMemo(() => {
    const map = new Map<string, Skill[]>();
    for (const s of filteredSkills) {
      const cat = s.category || 'Other';
      const list = map.get(cat) ?? [];
      list.push(s);
      map.set(cat, list);
    }
    return Array.from(map.entries());
  }, [filteredSkills]);

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-sm font-semibold text-slate-800">{label}</label>
        {helperText && <p className="text-xs text-slate-500 mt-0.5">{helperText}</p>}
      </div>

      {selectedSkills.length > 0 && (
        <div className="flex flex-wrap gap-2 rounded-xl bg-slate-50 border border-slate-200 p-3">
          {selectedSkills.map((s) => (
            <SkillChip
              key={s.id}
              name={s.name}
              variant={variant}
              onRemove={() => toggleSkill(s.id)}
            />
          ))}
        </div>
      )}

      <div className="relative">
        <Search
          className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search skills by name or category (e.g. React, SQL, Figma)..."
          aria-label={`Search ${label}`}
          className="input-field pl-10"
        />
      </div>

      {search.trim().length >= 2 && !exactMatchExists && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-primary-300 bg-primary-50/60 p-3">
          <div className="text-xs text-slate-700">
            Can&apos;t find <span className="font-semibold">&ldquo;{search.trim()}&rdquo;</span>? Add it to SkillSwap:
          </div>
          <div className="flex items-center gap-2">
            <select
              aria-label="New skill category"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
            >
              <option value="Web Development">Web Development</option>
              <option value="Design">Design</option>
              <option value="Data">Data</option>
              <option value="Business/Office">Business/Office</option>
            </select>
            <button
              type="button"
              disabled={createSkillMutation.isPending}
              onClick={() =>
                createSkillMutation.mutate({
                  name: search.trim(),
                  category: newCategory,
                })
              }
              className="btn-primary py-1.5 px-3 text-xs"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              {createSkillMutation.isPending ? 'Adding...' : 'Add skill'}
            </button>
          </div>
        </div>
      )}

      <div className="max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 space-y-4">
        {isLoading ? (
          <p className="text-xs text-slate-500 py-4 text-center">Loading skills...</p>
        ) : grouped.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">No matching skills found.</p>
        ) : (
          grouped.map(([category, items]) => (
            <div key={category} className="space-y-2">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {category}
              </h4>
              <div className="flex flex-wrap gap-2">
                {items.map((skill) => {
                  const active = selectedIds.includes(skill.id);
                  return (
                    <button
                      key={skill.id}
                      type="button"
                      onClick={() => toggleSkill(skill.id)}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all min-h-[34px] ${
                        active
                          ? variant === 'offered'
                            ? 'border-primary-500 bg-primary-600 text-white shadow-sm'
                            : 'border-secondary-600 bg-secondary-700 text-white shadow-sm'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {active && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                      {skill.name}
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
