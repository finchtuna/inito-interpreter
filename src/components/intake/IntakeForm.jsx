'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import {
  CONDITIONS,
  CYCLE_REGULARITY,
  TTC_DURATION,
  PREGNANCY_HISTORY,
} from '@/lib/constants';

const INITIAL_FORM = {
  name: '',
  age: '',
  height: '',
  weight: '',
  cycleLength: '',
  cycleRegularity: '',
  lmpDate: '',
  ttcDuration: '',
  conditions: [],
  conditionsOther: '',
  medications: '',
  pregnancyHistory: [],
  labAMH: '',
  labTSH: '',
  labProgesterone: '',
  primaryConcern: '',
};

function FormSection({ title, description, children }) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-semibold text-foreground">{title}</h3>
        {description && (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {children}
    </div>
  );
}

function FieldError({ message }) {
  if (!message) return null;
  return <p className="mt-1 text-sm text-destructive">{message}</p>;
}

function CheckboxGroup({ options, selected, onChange, name }) {
  const toggle = (value) => {
    if (value === 'none') {
      onChange(selected.includes('none') ? [] : ['none']);
      return;
    }
    const without = selected.filter((v) => v !== 'none');
    if (without.includes(value)) {
      onChange(without.filter((v) => v !== value));
    } else {
      onChange([...without, value]);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {options.map((opt) => (
        <label
          key={opt.value}
          className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-input px-3 py-2.5 text-sm transition-colors hover:bg-secondary/50 has-[:checked]:border-primary/40 has-[:checked]:bg-primary/5"
        >
          <input
            type="checkbox"
            name={name}
            value={opt.value}
            checked={selected.includes(opt.value)}
            onChange={() => toggle(opt.value)}
            className="h-4 w-4 rounded border-input text-primary accent-primary"
          />
          {opt.label}
        </label>
      ))}
    </div>
  );
}

function SelectField({ options, value, onChange, placeholder, id }) {
  return (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
    >
      <option value="" disabled>
        {placeholder}
      </option>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

function isFiniteNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed);
}

function validate(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = 'Name is required';
  if (form.name.trim().length > 80) errors.name = 'Name must be 80 characters or less';
  if (!form.age) {
    errors.age = 'Age is required';
  } else if (!isFiniteNumber(form.age)) {
    errors.age = 'Please enter a valid age';
  } else if (Number(form.age) < 14 || Number(form.age) > 60) {
    errors.age = 'Please enter an age between 14 and 60';
  }
  if (!form.cycleRegularity) errors.cycleRegularity = 'Please select your cycle regularity';
  if (!form.lmpDate) errors.lmpDate = 'Last menstrual period date is required';
  if (form.lmpDate) {
    const lmp = new Date(form.lmpDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (Number.isNaN(lmp.getTime()) || lmp > today) {
      errors.lmpDate = 'Please enter a valid LMP date that is not in the future';
    }
  }
  if (!form.ttcDuration) errors.ttcDuration = 'Please select how long you\'ve been TTC';
  if (!form.primaryConcern.trim()) {
    errors.primaryConcern = 'Please describe your primary concern or question';
  } else if (form.primaryConcern.trim().length > 1500) {
    errors.primaryConcern = 'Primary concern must be 1500 characters or less';
  }
  if (form.cycleLength && !isFiniteNumber(form.cycleLength)) {
    errors.cycleLength = 'Cycle length must be a number';
  } else if (
    form.cycleLength &&
    (Number(form.cycleLength) < 15 || Number(form.cycleLength) > 90)
  ) {
    errors.cycleLength = 'Cycle length should be between 15 and 90 days';
  }
  if (form.conditions.includes('other') && !form.conditionsOther.trim()) {
    errors.conditionsOther = 'Please specify your other condition(s)';
  }
  if (form.conditionsOther.trim().length > 500) {
    errors.conditionsOther = 'Other conditions must be 500 characters or less';
  }
  if (form.medications.trim().length > 1500) {
    errors.medications = 'Medications must be 1500 characters or less';
  }
  if (
    form.labAMH &&
    (!isFiniteNumber(form.labAMH) || Number(form.labAMH) < 0 || Number(form.labAMH) > 25)
  ) {
    errors.labAMH = 'AMH should be between 0 and 25 ng/mL';
  }
  if (
    form.labTSH &&
    (!isFiniteNumber(form.labTSH) || Number(form.labTSH) < 0 || Number(form.labTSH) > 25)
  ) {
    errors.labTSH = 'TSH should be between 0 and 25 mIU/L';
  }
  if (
    form.labProgesterone &&
    (!isFiniteNumber(form.labProgesterone) ||
      Number(form.labProgesterone) < 0 ||
      Number(form.labProgesterone) > 80)
  ) {
    errors.labProgesterone = 'Progesterone should be between 0 and 80 ng/mL';
  }
  return errors;
}

export default function IntakeForm({ onSubmit }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState(false);

  const update = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (touched) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched(true);
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length === 0) {
      onSubmit(form);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Basic Info */}
      <FormSection title="About You">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <Label htmlFor="name">
              Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="name"
              placeholder="First name"
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              maxLength={80}
              className="mt-1.5"
            />
            <FieldError message={errors.name} />
          </div>
          <div>
            <Label htmlFor="age">
              Age <span className="text-destructive">*</span>
            </Label>
            <Input
              id="age"
              type="number"
              min="14"
              max="60"
              placeholder="Age"
              value={form.age}
              onChange={(e) => update('age', e.target.value)}
              className="mt-1.5"
            />
            <FieldError message={errors.age} />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="height">Height</Label>
            <Input
              id="height"
              placeholder={'e.g. 5\'4" or 163 cm'}
              value={form.height}
              onChange={(e) => update('height', e.target.value)}
              maxLength={120}
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="weight">Weight</Label>
            <Input
              id="weight"
              placeholder="e.g. 135 lbs or 61 kg"
              value={form.weight}
              onChange={(e) => update('weight', e.target.value)}
              maxLength={120}
              className="mt-1.5"
            />
          </div>
        </div>
      </FormSection>

      <hr className="border-border" />

      {/* Cycle Info */}
      <FormSection
        title="Cycle Information"
        description="This helps us understand your hormonal patterns in context."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="cycleLength">Average Cycle Length (days)</Label>
            <Input
              id="cycleLength"
              type="number"
              min="15"
              max="90"
              placeholder="e.g. 28"
              value={form.cycleLength}
              onChange={(e) => update('cycleLength', e.target.value)}
              className="mt-1.5"
            />
            <FieldError message={errors.cycleLength} />
          </div>
          <div>
            <Label htmlFor="cycleRegularity">
              Cycle Regularity <span className="text-destructive">*</span>
            </Label>
            <div className="mt-1.5">
              <SelectField
                id="cycleRegularity"
                options={CYCLE_REGULARITY}
                value={form.cycleRegularity}
                onChange={(v) => update('cycleRegularity', v)}
                placeholder="Select regularity..."
              />
            </div>
            <FieldError message={errors.cycleRegularity} />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="lmpDate">
              Last Menstrual Period (LMP) <span className="text-destructive">*</span>
            </Label>
            <Input
              id="lmpDate"
              type="date"
              value={form.lmpDate}
              onChange={(e) => update('lmpDate', e.target.value)}
              className="mt-1.5"
            />
            <FieldError message={errors.lmpDate} />
          </div>
          <div>
            <Label htmlFor="ttcDuration">
              How Long TTC <span className="text-destructive">*</span>
            </Label>
            <div className="mt-1.5">
              <SelectField
                id="ttcDuration"
                options={TTC_DURATION}
                value={form.ttcDuration}
                onChange={(v) => update('ttcDuration', v)}
                placeholder="Select duration..."
              />
            </div>
            <FieldError message={errors.ttcDuration} />
          </div>
        </div>
      </FormSection>

      <hr className="border-border" />

      {/* Medical History */}
      <FormSection
        title="Medical History"
        description="Select all that apply. This helps personalize your analysis."
      >
        <div>
          <Label>Known Conditions</Label>
          <div className="mt-2">
            <CheckboxGroup
              name="conditions"
              options={CONDITIONS}
              selected={form.conditions}
              onChange={(v) => update('conditions', v)}
            />
          </div>
          {form.conditions.includes('other') && (
            <div>
              <Input
                placeholder="Please specify other condition(s)"
                value={form.conditionsOther}
                onChange={(e) => update('conditionsOther', e.target.value)}
                maxLength={500}
                className="mt-3"
              />
              <FieldError message={errors.conditionsOther} />
            </div>
          )}
        </div>

        <div>
          <Label htmlFor="medications">Current Medications &amp; Supplements</Label>
          <Textarea
            id="medications"
            placeholder="List any medications, supplements, or vitamins you're currently taking (e.g. prenatal, CoQ10, letrozole, metformin...)"
            value={form.medications}
            onChange={(e) => update('medications', e.target.value)}
            maxLength={1500}
            className="mt-1.5"
            rows={3}
          />
          <FieldError message={errors.medications} />
        </div>

        <div>
          <Label>Pregnancy History</Label>
          <div className="mt-2">
            <CheckboxGroup
              name="pregnancyHistory"
              options={PREGNANCY_HISTORY}
              selected={form.pregnancyHistory}
              onChange={(v) => update('pregnancyHistory', v)}
            />
          </div>
        </div>
      </FormSection>

      <hr className="border-border" />

      {/* Labs (Optional) */}
      <FormSection
        title="Recent Lab Values"
        description="Optional — if you have recent blood work, it helps us provide better context."
      >
        <Card className="border-dashed bg-secondary/20">
          <CardContent className="px-4 pb-4 pt-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="labAMH">AMH (ng/mL)</Label>
                <Input
                  id="labAMH"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="e.g. 2.5"
                  value={form.labAMH}
                  onChange={(e) => update('labAMH', e.target.value)}
                  className="mt-1.5"
                />
                <FieldError message={errors.labAMH} />
              </div>
              <div>
                <Label htmlFor="labTSH">TSH (mIU/L)</Label>
                <Input
                  id="labTSH"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="e.g. 1.8"
                  value={form.labTSH}
                  onChange={(e) => update('labTSH', e.target.value)}
                  className="mt-1.5"
                />
                <FieldError message={errors.labTSH} />
              </div>
              <div>
                <Label htmlFor="labProgesterone">Progesterone (ng/mL)</Label>
                <Input
                  id="labProgesterone"
                  type="number"
                  step="0.1"
                  min="0"
                  placeholder="e.g. 12.5"
                  value={form.labProgesterone}
                  onChange={(e) => update('labProgesterone', e.target.value)}
                  className="mt-1.5"
                />
                <FieldError message={errors.labProgesterone} />
              </div>
            </div>
          </CardContent>
        </Card>
      </FormSection>

      <hr className="border-border" />

      {/* Primary Concern */}
      <FormSection
        title="Your Question"
        description="What would you most like to understand about your chart?"
      >
        <div>
          <Label htmlFor="primaryConcern">
            Primary Concern <span className="text-destructive">*</span>
          </Label>
          <Textarea
            id="primaryConcern"
            placeholder="e.g. I'm not sure if I ovulated this cycle — my PdG seems low. Is my luteal phase long enough? Should I be concerned about the double LH surge?"
            value={form.primaryConcern}
            onChange={(e) => update('primaryConcern', e.target.value)}
            maxLength={1500}
            className="mt-1.5"
            rows={4}
          />
          <FieldError message={errors.primaryConcern} />
        </div>
      </FormSection>

      {/* Privacy note + submit */}
      <div className="space-y-4 pt-2">
        <p className="text-center text-xs text-muted-foreground">
          Your information is used only to generate your report and is never stored or shared.
        </p>

        {touched && Object.keys(errors).length > 0 && (
          <Card className="border-destructive/30 bg-destructive/5">
            <CardContent className="px-4 pb-3 pt-3">
              <p className="text-sm font-medium text-destructive">
                Please fix the highlighted fields above before continuing.
              </p>
            </CardContent>
          </Card>
        )}

        <div className="flex justify-end">
          <Button type="submit" size="lg" className="px-8">
            Next: Upload Chart
          </Button>
        </div>
      </div>
    </form>
  );
}
