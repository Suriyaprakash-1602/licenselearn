import { RuleMatchSet } from '../types';

export const RULE_MATCH_SETS: RuleMatchSet[] = [
  {
    id: 'RM-01',
    title: 'Set 1 — Signals, Lanes & Emergencies',
    pairs: [
      {
        id: 'rm1-1',
        situation: 'Ambulance approaches behind with siren on',
        rule: 'Move smoothly left and yield clear passage',
        explanation: 'Emergency vehicles have priority under the MV Act — give free passage safely.',
      },
      {
        id: 'rm1-2',
        situation: 'Steady amber traffic light 40 m ahead',
        rule: 'Slow down and stop safely before stop line',
        explanation: 'Amber warns red is imminent; do not accelerate to race the light.',
      },
      {
        id: 'rm1-3',
        situation: 'Driving beside a solid white centre line',
        rule: 'Stay in lane — do not cross to overtake',
        explanation: 'Continuous white lines restrict crossing/overtaking because of risk ahead.',
      },
      {
        id: 'rm1-4',
        situation: 'Uncontrolled 4-way junction in India',
        rule: 'Yield to vehicles approaching from your right',
        explanation: 'In left-hand traffic, vehicles coming from your right have priority.',
      },
    ],
  },
  {
    id: 'RM-02',
    title: 'Set 2 — Safety Gear & Legal Documents',
    pairs: [
      {
        id: 'rm2-1',
        situation: 'Carrying a pillion passenger on a scooter',
        rule: 'Both rider and pillion wear fastened BIS helmets',
        explanation: 'Helmets protect both riders above age 4 on public roads.',
      },
      {
        id: 'rm2-2',
        situation: 'Checking exhaust emission compliance',
        rule: 'Valid Pollution Under Control (PUC) certificate',
        explanation: 'Required periodically for non-exempt combustion vehicles.',
      },
      {
        id: 'rm2-3',
        situation: 'Practising with a Learner’s Licence (LL)',
        rule: 'Display red "L" plate & ride with licensed guide',
        explanation: 'CMVR mandates visible L plates and a licensed accompanying driver.',
      },
      {
        id: 'rm2-4',
        situation: 'Urgent call arrives while driving on city road',
        rule: 'Pull over safely off traffic before answering',
        explanation: 'Avoid handheld phone distraction while driving or riding.',
      },
    ],
  },
  {
    id: 'RM-03',
    title: 'Set 3 — Vulnerable Users & Weather',
    pairs: [
      {
        id: 'rm3-1',
        situation: 'School zone during dismissal hour',
        rule: 'Reduce speed sharply and avoid honking',
        explanation: 'Children may step out unexpectedly from between buses.',
      },
      {
        id: 'rm3-2',
        situation: 'Heavy rain and slippery tarmac',
        rule: 'Double following distance & use low beams',
        explanation: 'Wet roads extend braking distance and reduce visibility.',
      },
      {
        id: 'rm3-3',
        situation: 'Vehicle stopped directly ahead at zebra stripes',
        rule: 'Do not overtake — stop and watch for pedestrians',
        explanation: 'A hidden pedestrian is likely crossing in front of the stopped car.',
      },
      {
        id: 'rm3-4',
        situation: 'Unmanned railway crossing ahead',
        rule: 'Stop, look and listen both ways before crossing',
        explanation: 'Always confirm no train approaches before entering the track.',
      },
    ],
  },
];
