import { ArrowLeft, ArrowRight, CalendarDays, Check, Compass, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Breadcrumb, Crumb } from '@/components/common'
import { Button } from '@/components/ui/button'
import { Confirm } from '@/components/ui/sheet'
import { useOrientation } from '@/contexts/OrientationContext'
import { answerLabel, stages, toggleAnswer, validateAnswers } from '@/services/orientation.service'
import { DAYS, SLOTS, type Question } from '@/types'
import { DAY_LABELS, SLOT_LABELS } from '@/utils/format'

const weekdayEvenings = DAYS.slice(0, 5).map(day => `${day}:EVENING`)
const weekends = DAYS.slice(-2).flatMap(day => SLOTS.map(slot => `${day}:${slot}`))
const sameSelection = (a: readonly string[], b: readonly string[]) => a.length === b.length && b.every(item => a.includes(item))

function ScheduleQuestion({ question, selected, onChange }: { question: Question; selected: string[]; onChange: (value: string[]) => void }) {
  const quickOptions = [
    ['Các buổi tối trong tuần', weekdayEvenings], ['Cuối tuần', weekends],
    ...question.options.map(option => [option.label, [option.value]] as const),
  ] as const
  return <>
    <div className="schedule-quick">
      {quickOptions.map(([label, values]) => <button className="chip" type="button" key={label} aria-pressed={sameSelection(selected, values)}
        onClick={() => onChange(sameSelection(selected, values) ? [] : [...values])}>{label}</button>)}
    </div>
    <table className="schedule-grid" aria-label="Chọn giờ rảnh theo ngày">
      <thead><tr><th scope="col">Ngày</th>{SLOTS.map(slot => <th scope="col" key={slot}>{SLOT_LABELS[slot]}</th>)}</tr></thead>
      <tbody>{DAYS.map(day => <tr key={day}>
        <th scope="row">{DAY_LABELS[day]}</th>{SLOTS.map(slot => {
          const cell = `${day}:${slot}`
          const active = selected.includes(cell)
          return <td key={slot}><button type="button" className="schedule-cell" aria-label={answerLabel('q9', cell)} aria-pressed={active}
            onClick={() => onChange(toggleAnswer(question, selected, cell))}>{active ? <Check size={17} /> : <span aria-hidden />}</button></td>
        })}
      </tr>)}</tbody>
    </table>
    <p className="small muted" aria-live="polite">{selected.some(value => value.includes(':')) ? `Đã chọn ${selected.length} khung giờ` : 'Chọn các ô bạn có thể tham gia.'}</p>
  </>
}

function QuestionCard({ question, selected, invalid, onChange }: { question: Question; selected: string[]; invalid: boolean; onChange: (values: string[]) => void }) {
  const multi = question.type === 'MULTIPLE_CHOICE'
  const showCount = multi && question.layout !== 'SCHEDULE'
  return <fieldset className={`question-card${invalid ? ' question-invalid' : ''}${question.type === 'SCENARIO_CHOICE' ? ' question-scenario' : ''}`}
    id={question.id} tabIndex={-1} aria-describedby={invalid ? `${question.id}-error` : undefined}>
    <legend className="sr-only">{question.title}</legend>
    <div className="question-kicker">
      <span>Câu {question.id.slice(1)}{question.type === 'SCENARIO_CHOICE' && ' · Tình huống'}</span>
      {showCount && <span>Chọn tối đa {question.max} · {selected.length}/{question.max}</span>}
      {question.layout === 'SCHEDULE' && <CalendarDays size={17} />}
    </div>
    <h2 aria-hidden="true">{question.title}</h2>
    {question.layout === 'SCHEDULE' ? <ScheduleQuestion question={question} selected={selected} onChange={onChange} />
      : <div className="question-options">
        {question.options.map(option => {
          const disabled = multi && !selected.includes(option.value) && !option.exclusive && selected.length >= question.max
          return <label className="survey-option" key={option.value}>
            <input type={multi ? 'checkbox' : 'radio'} name={question.id} value={option.value}
              checked={selected.includes(option.value)} disabled={disabled}
              onChange={() => onChange(toggleAnswer(question, selected, option.value))} />
            <span>{option.label}</span>
          </label>
        })}
      </div>}
    {invalid && <p id={`${question.id}-error`} className="form-error">Vui lòng trả lời câu hỏi này.</p>}
  </fieldset>
}

export function OrientationPage() {
  const survey = useOrientation()
  const navigate = useNavigate()
  const [invalid, setInvalid] = useState<string[]>([])
  const [review, setReview] = useState(false)
  const stage = stages[survey.step]
  const last = survey.step === stages.length - 1
  const answered = stages.flatMap(stage => stage.questions).filter(question => survey.answers[question.id]?.length).length

  function scrollToTop() { document.getElementById('survey-progress')?.scrollIntoView({ block: 'start' }) }
  function edit(index: number) {
    survey.goToStep(index)
    setInvalid([])
    setReview(false)
    scrollToTop()
  }

  function showErrors(ids: string[]) {
    setInvalid(ids)
    if (ids.length) requestAnimationFrame(() => {
      const element = document.getElementById(ids[0])
      element?.focus({ preventScroll: true })
      element?.scrollIntoView({ block: 'center' })
    })
  }

  function advance() {
    const errors = last ? survey.validateStep() : survey.nextStep()
    showErrors(errors)
    if (errors.length) return
    if (last) setReview(true)
    scrollToTop()
  }

  function submit() {
    const errors = survey.submitSurvey()
    if (!errors.length) navigate('/recommendations')
    else {
      const index = stages.findIndex(stage => stage.questions.some(question => errors.includes(question.id)))
      edit(index)
      showErrors(errors)
    }
  }

  return <div className="wrap page">
    <Breadcrumb><Crumb>Tìm CLB cho tôi</Crumb></Breadcrumb>
    <div className="page-intro">
      <p className="eyebrow"><Compass size={17} /> Khảo sát định hướng</p>
      <h1>Tìm CLB cho tôi</h1><p>16 câu hỏi · 4 chặng · Khoảng 3–5 phút</p>
    </div>
    <div className="survey-layout" id="survey-progress">
      <aside className="survey-aside">
        <div className="survey-progress-heading"><h2>Tiến độ của bạn</h2><strong>{answered}/16 câu</strong></div>
        <progress max={16} value={answered} aria-label="Tiến độ khảo sát" />
        <ol className="survey-stepper">
          {stages.map(({ id, title, questions }, index) => {
            const done = !validateAnswers(survey.answers, questions).length
            const available = index <= survey.step || !validateAnswers(survey.answers, stages.slice(0, index).flatMap(stage => stage.questions)).length
            return <li key={id}><button type="button" disabled={!available} aria-current={survey.step === index && !review ? 'step' : undefined}
              onClick={() => edit(index)}><span className="step-number">{done ? <Check size={15} aria-label="Đã hoàn thành" /> : id}</span><span>{title}</span></button></li>
          })}
        </ol>
        <p className="small muted">Câu trả lời được lưu trên trình duyệt này.</p>
        {answered > 0 && <Confirm trigger={<Button variant="ghost" size="sm"><RotateCcw size={15} /> Làm lại khảo sát</Button>}
          title="Làm lại khảo sát?" description="Câu trả lời và kết quả đang lưu sẽ bị xóa."
          onConfirm={() => { survey.resetSurvey(); setReview(false); setInvalid([]); scrollToTop() }} />}
        {survey.completed && <Button variant="outline" size="sm" asChild><Link to="/recommendations">Xem kết quả đã lưu <ArrowRight size={16} /></Link></Button>}
      </aside>
      <section className="survey-main" aria-label={review ? 'Xem lại câu trả lời' : stage.title}>
        {review ? <>
          <div className="survey-stage-title"><p className="eyebrow">Kiểm tra câu trả lời</p><h2>Xem lại trước khi tính kết quả</h2></div>
          {stages.map((group, index) => <section className="panel review-stage" key={group.id}>
            <div className="section-header"><h3>{group.title}</h3><Button variant="outline" size="sm" onClick={() => edit(index)}>Chỉnh sửa</Button></div>
            <dl>{group.questions.map(question => <div key={question.id}><dt>{question.title}</dt><dd>{survey.answers[question.id]?.map(value => answerLabel(question.id, value)).join(', ') || 'Chưa trả lời'}</dd></div>)}</dl>
          </section>)}
          <div className="survey-actions"><Button variant="outline" onClick={() => edit(stages.length - 1)}><ArrowLeft size={17} /> Quay lại</Button>
            <Button onClick={submit}>Tính kết quả <ArrowRight size={17} /></Button></div>
        </> : <>
          <div className="survey-stage-title"><p className="eyebrow">Chặng {stage.id}/{stages.length}</p><h2>{stage.title}</h2></div>
          {stage.questions.map(question => <QuestionCard key={question.id} question={question} selected={survey.answers[question.id] ?? []}
            invalid={invalid.includes(question.id)} onChange={values => {
              survey.setAnswer(question.id, values)
              if (values.length) setInvalid(previous => previous.filter(id => id !== question.id))
            }} />)}
          {invalid.length > 0 && <p className="form-error" role="alert">Hãy trả lời các câu hỏi còn thiếu để tiếp tục.</p>}
          <div className="survey-actions">
            {survey.step > 0 ? <Button variant="outline" onClick={() => edit(survey.step - 1)}><ArrowLeft size={17} /> Quay lại</Button>
              : <Button variant="ghost" asChild><Link to="/"><ArrowLeft size={17} /> Trang chủ</Link></Button>}
            <Button onClick={advance}>{last ? 'Xem lại câu trả lời' : 'Tiếp tục'} <ArrowRight size={17} /></Button>
          </div>
        </>}
      </section>
    </div>
  </div>
}
