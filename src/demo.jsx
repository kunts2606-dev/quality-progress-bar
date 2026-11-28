import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {QualityProgress, defaultThresholds} from './QualityProgress.jsx';

function App(){
  const [score,setScore]=useState(54);
  const [loading,setLoading]=useState(false);
  const [thresholds,setThresholds]=useState(defaultThresholds);
  const {mediumFrom,goodFrom}=thresholds;
  const presets=[
    ['Плохие',Math.min(6,mediumFrom-1)],
    ['Средние',Math.max(mediumFrom,Math.min(54,goodFrom-1))],
    ['Хорошие',100]
  ];

  function chooseScore(value){
    setScore(value);
    setLoading(false);
  }

  return <main>
    <h1>Шкала качества требований</h1>
    <div className="preview">
      <QualityProgress score={loading?null:score} thresholds={thresholds}/>
    </div>
    <div className="presets" aria-label="Примеры оценок">
      {presets.map(([label,value])=><button key={label} type="button" aria-pressed={!loading&&value===score}
        onClick={()=>chooseScore(value)}>{label}</button>)}
      <button type="button" aria-pressed={loading} onClick={()=>setLoading(!loading)}>Загрузка</button>
    </div>
    <label className="score-control">Оценка <output>{score}%</output>
      <input type="range" min="0" max="100" value={score} onChange={event=>chooseScore(event.target.valueAsNumber)}/>
    </label>
    <fieldset>
      <legend>Пороги уровней</legend>
      <label>Средние от
        <input type="number" min="1" max={goodFrom-1} value={mediumFrom}
          onChange={event=>{
            const value=event.target.valueAsNumber;
            if(Number.isInteger(value)&&value>=1&&value<goodFrom)setThresholds({...thresholds,mediumFrom:value});
          }}/>
      </label>
      <label>Хорошие от
        <input type="number" min={mediumFrom+1} max="100" value={goodFrom}
          onChange={event=>{
            const value=event.target.valueAsNumber;
            if(Number.isInteger(value)&&value>mediumFrom&&value<=100)setThresholds({...thresholds,goodFrom:value});
          }}/>
      </label>
    </fieldset>
  </main>;
}

createRoot(document.getElementById('demo')).render(<App/>);
