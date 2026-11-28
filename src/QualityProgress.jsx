import React, {useEffect, useId, useState} from 'react';
import {AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform} from 'motion/react';

const readinessColumns=51;
const readinessRows=9;
const readinessWidth=256;
const readinessHeight=44;
const readinessPitch=(readinessWidth-4)/(readinessColumns-1);
const readinessFlicker=Array.from({length:3},(_,group)=>
  Array.from({length:21},(_,index)=>({
    column:(index*17+Math.floor(index/3)*7+group*11)%readinessColumns,
    row:(index*7+group*4)%readinessRows
  }))
);

function ReadinessLoadingGlints(){
  const [dots]=useState(()=>{
    const cells=Array.from({length:readinessColumns*readinessRows},(_,index)=>index);
    return Array.from({length:64},()=>{
      const [cell]=cells.splice(Math.floor(Math.random()*cells.length),1);
      return {
        cell,
        delay:Math.random()*1.6,
        duration:1.35+Math.random()*1.4,
        pause:.12+Math.random()*1.25,
        peak:.32+Math.random()*.24
      };
    });
  });
  return dots.map(({cell,delay,duration,pause,peak})=><motion.rect key={cell} className="quality-score-pulse"
    x={(cell%readinessColumns)*readinessPitch} y={Math.floor(cell/readinessColumns)*5} width="4" height="4" rx="1"
    initial={{opacity:0}} animate={{opacity:[0,peak,0]}}
    transition={{delay,duration,repeat:Infinity,repeatDelay:pause,times:[0,.38,1],ease:'easeInOut'}}/>);
}

function ReadinessGlints(){
  return readinessFlicker.map((squares,group)=><motion.g key={group} className="quality-score-glint"
    initial={{opacity:0}} animate={{opacity:[0,.28,.06,0]}}
    transition={{duration:2.5+group*.31,delay:group*.37,repeat:Infinity,ease:'easeInOut'}}>
    {squares.map(({column,row},index)=><rect key={index} x={column*readinessPitch} y={row*5} width="4" height="4" rx="1"/>)}
  </motion.g>);
}

function ReadinessScale({width,checking,reduced,mediumFrom,goodFrom}){
  const id=useId();
  const gradient='url(#'+id+'gradient)';
  return <svg viewBox={`0 0 ${readinessWidth} ${readinessHeight}`} aria-hidden="true">
    <defs>
      <pattern id={id+'cells'} width={readinessPitch} height="5" patternUnits="userSpaceOnUse">
        <rect width="4" height="4" rx="1" fill="white"/>
      </pattern>
      <mask id={id+'grid'} maskUnits="userSpaceOnUse" x="0" y="0" width={readinessWidth} height={readinessHeight}>
        <rect width={readinessWidth} height={readinessHeight} fill={'url(#'+id+'cells)'}/>
      </mask>
      <linearGradient id={id+'gradient'} gradientUnits="userSpaceOnUse" x2={readinessWidth}>
        <stop stopColor="#fcb1a7"/>
        <stop offset={mediumFrom+"%"} stopColor="#f6d53d"/>
        <stop offset={goodFrom+"%"} stopColor="#8ee29c"/>
      </linearGradient>
      <clipPath id={id+'progress'}>
        <motion.rect height={readinessHeight} style={{width}}/>
      </clipPath>
    </defs>
    <g mask={'url(#'+id+'grid)'}>
      <rect className="quality-score-track" width={readinessWidth} height={readinessHeight}/>
      <AnimatePresence>
        {checking&&<motion.g key="loading" fill={gradient} exit={{opacity:0}}
          transition={{duration:reduced?0:.3,ease:'easeOut'}}>
          <rect width={readinessWidth} height={readinessHeight} opacity=".06"/>
          {!reduced&&<ReadinessLoadingGlints/>}
        </motion.g>}
      </AnimatePresence>
      {!checking&&<g clipPath={'url(#'+id+'progress)'}>
        <rect width={readinessWidth} height={readinessHeight} fill={gradient}/>
        {!reduced&&<ReadinessGlints/>}
      </g>}
    </g>
  </svg>;
}

export const defaultThresholds={mediumFrom:50,goodFrom:80};

export function qualityLevel(score,{mediumFrom,goodFrom}=defaultThresholds){
  if(score>=goodFrom)return 'good';
  if(score>=mediumFrom)return 'medium';
  return 'poor';
}

const defaultLabels={poor:'Плохие',medium:'Средние',good:'Хорошие'};

export function QualityProgress({
  score,
  thresholds=defaultThresholds,
  labels=defaultLabels,
  label='Качество требований',
  loadingLabel='Проверяем требования…'
}){
  const reduced=useReducedMotion();
  const checking=!Number.isFinite(score);
  const value=checking?0:Math.min(100,Math.max(0,score));
  const level=checking?null:qualityLevel(value,thresholds);
  const progress=useMotionValue(0);
  const width=useTransform(progress,latest=>readinessWidth*latest/100);

  useEffect(()=>{
    if(checking||reduced){
      progress.set(value);
      return;
    }
    const animation=animate(progress,value,{duration:.76,ease:[.32,.04,.24,1]});
    return ()=>animation.stop();
  },[checking,progress,reduced,value]);

  return <div className="quality-progress" data-level={level??'loading'}>
    <div className="quality-score-scale"
      role={checking?undefined:'meter'}
      aria-label={checking?undefined:label}
      aria-valuemin={checking?undefined:0}
      aria-valuemax={checking?undefined:100}
      aria-valuenow={checking?undefined:value}
      aria-valuetext={checking?undefined:labels[level]+', '+value+'%'}>
      <ReadinessScale width={width} checking={checking} reduced={reduced} {...thresholds}/>
    </div>
    <div className="quality-progress-caption" role="status">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span key={checking?'loading':level}
          initial={reduced?false:{opacity:0,y:4}} animate={{opacity:1,y:0}}
          exit={reduced?undefined:{opacity:0,y:-3}}
          transition={{duration:reduced?0:.22}}>
          {checking?loadingLabel:<>{labels[level]} <strong>{value}%</strong></>}
        </motion.span>
      </AnimatePresence>
    </div>
  </div>;
}
