// Fictional records for reasoning practice. Each stage is readable on its own.
// Keys mirror the diagram, including the three parallel incident branches.
const cases = {
  'configuration-change': {
    title: 'Two revisions of a door controller',
    stages: {
      identify: ['A change request names controller revision B. The fleet register lists revision A on car 16 and B on car 18.', 'Which car does the request cover?', 'The revision points to car 18, but the register may lag installation. The change owner needs the affected units and their fitted hardware, software and settings identified together.'],
      assess: ['A revised input map affects both the local door indication and the train-wide status display. The test proposal mentions only the local indication.', 'Which interface is missing from the evidence plan?', 'The train-wide display consumes the same status. Its interpretation of the revised input needs review with the team responsible for that display.'],
      decision: ['The review record accepts a trial on car 18. A planning sheet lists every car fitted with revision B.', 'How far does the decision extend?', 'The recorded disposition covers one trial car. The planning sheet gives a potential population, with wider deployment still undecided.'],
      implement: ['The installation record for car 18 identifies the new software. Its attached settings file carries the identifier of the earlier trial.', 'What is still uncertain about the installation?', 'A software identifier alone cannot resolve which settings were loaded. The installer and configuration owner need a traceable link to the actual fitted combination.'],
      verify: ['A passing test report names the revised software and the old input map. The change concerns the new map.', 'Can that report close the input-map question?', 'Its result belongs to the combination tested. The reviewer needs evidence for the new map or a justified assessment of which results still apply.'],
      reconcile: ['The trial record now identifies car 18 and its verified map. The maintenance copy of the fleet register still shows the old map.', 'Who could rely on the wrong baseline?', 'Maintainers could diagnose a fault against the earlier map. The records owner needs the fitted state, trial limits and unresolved discrepancy visible to future users.']
    }
  },
  'asset-handover': {
    title: 'A replacement pump at the depot',
    stages: {
      boundary: ['The project replaces a sump pump. The discharge pipe and the alarm screen belong to existing systems.', 'Where does responsibility meet another asset?', 'The outlet connection and the alarm interface each have a receiving owner. Defining these interfaces avoids assuming the entire drainage system has changed hands.'],
      package: ['The pump nameplate reads P17. The drawing shows P17 and the alarm schedule still calls it P12.', 'Which record mismatch matters to the receiver?', 'A controller may report P12 while a technician looks for P17. A reconciled identifier or documented mapping links the call, drawing and installed asset.'],
      readiness: ['The operations team has seen the P17 alarm. The maintainer has the manual for the previous pump model.', 'What remains open after the demonstration?', 'The alarm demonstration covers one operational interface. The maintainer still needs applicable servicing information and clarity about support for the new model.'],
      acceptance: ['A signed record covers the replacement pump. The attached list leaves the updated alarm legend with the project team.', 'What did the signature cover?', 'The decision and its conditions define the accepted scope. The legend remains an assigned action until the responsible parties record its resolution.'],
      receive: ['After handover a technician finds that the spare listed against P17 fits the old pump.', 'Where should this discrepancy remain visible?', 'The receiving asset owner and stores team need the same part reference and correction record. That link keeps future orders connected to the installed pump.']
    }
  },
  'worksite-handback': {
    title: 'Two work groups beside one track',
    stages: {
      scope: ['A drainage team and a cable team share a work area. Their activity records have different location limits.', 'Does one completion record cover both groups?', 'Each record describes its own activity. The role coordinating the wider worksite needs an account of both boundaries and their common interface.'],
      condition: ['The drainage task is marked complete. The end-of-work sketch shows a temporary cover beside the access path.', 'What does the task status leave out?', 'The actual condition includes the cover, its location and any assessed constraints. A task counter cannot establish the condition of the path.'],
      interfaces: ['The cable team describes the same path as its continuing access route. The drainage record says only “area clear”.', 'Why can both descriptions be true?', 'The drainage team may mean that its own equipment has gone. The worksite coordinator still needs the cable team’s access needs and the status of the shared path.'],
      communicate: ['A message says “drainage complete”. The receiving role is responsible for a larger section of railway.', 'Which boundary might the receiver misunderstand?', 'The words describe one discipline. The receiver needs the exact area, remaining activities and constraints through the applicable control arrangements.'],
      retain: ['The end-state record assigns a later inspection of the temporary cover. The next shift receives a list of completed jobs only.', 'What could be lost at the shift change?', 'The follow-up owner, location and outstanding inspection can disappear from view. Continuing actions and any operating restrictions need a traceable handover even after the task closes.']
    }
  },
  'maintenance-release': {
    title: 'A door fault on car 24',
    stages: {
      need: ['A report says “second door sticking”. Car 24 has a second doorway on each side, and the train changed direction during the day.', 'What would identify the work subject?', 'The fleet’s fixed car, side and doorway identifiers connect the report to one assembly. A position relative to the direction of travel can change.'],
      deliver: ['A replacement actuator passed a bench test. The job sheet identifies the fitted actuator but contains no result for the door in the car.', 'Which result belongs to the installed door?', 'The bench result describes the component. Fitted operation also involves the mechanism, adjustment and controls, so the maintainer needs evidence appropriate to the assigned work.'],
      release: ['The delivery record now covers the repaired doorway and its fitted checks. A second report concerns a different door on car 24.', 'How much does this work record establish?', 'It supports the stated repair within its recorded limits. The second report retains its own status and must remain visible to whoever considers the vehicle as a whole.'],
      return: ['The repaired doorway has a release record. The fleet file also carries a separate unresolved vehicle restriction.', 'What does fleet management still need to consider?', 'A vehicle-level decision draws on the applicable maintenance evidence and conditions, including the separate restriction. Responsibilities and terminology depend on the railway.'],
      allocate: ['Car 24 appears on tomorrow’s service roster. The depot record gives a stabling road but no movement information.', 'What can a roster tell a depot controller?', 'It identifies the intended use. Vehicle availability, the route out of the depot and authority for a particular movement are separate questions.']
    }
  },
  'duty-handover': {
    title: 'An intermittent station radio link',
    stages: {
      prepare: ['The outgoing log records two dropped calls at East station. The latest call succeeded and the fault ticket remains open.', 'What would a summary of the latest call omit?', 'It would hide the intermittent pattern. A useful handover connects the observed failures, most recent evidence and open ticket to the same location.'],
      exchange: ['The outgoing controller says “back up”. The incoming controller asks whether that means one successful call or completed repairs.', 'Why is that question useful?', 'A successful call is a time-specific observation. Repair status belongs to the technical record. The two controllers can leave uncertainty explicit while they compare accounts.'],
      'cross-check': ['The shift log describes East station. The ticket linked from it names East depot.', 'What should the incoming role question?', 'The log and ticket may refer to different links. Location and equipment identifiers need reconciliation before the ticket can support the station account.'],
      continue: ['The corrected ticket identifies East station. Its next update is due during the new shift.', 'What makes the open item actionable for the incoming team?', 'The record connects the ticket to a named follow-up role, the expected update and the outstanding question about intermittent service.']
    }
  },
  'incident-coordination': {
    title: 'Conflicting departure information',
    stages: {
      report: ['A passenger reports the wrong destination on one platform display. The report gives the station and time but no platform number.', 'What is known about the extent of the problem?', 'One reported observation warrants attention. Its exact location, the displayed wording and whether other channels disagree are still uncertain.'],
      context: ['The station team identifies platform 2. A central screen shows the current destination while a time-stamped photograph shows the earlier one.', 'Why might the two screens disagree?', 'The central screen can show intended content before a local display updates. Device identity, observation time and the last received update help distinguish delay from a mapping error.'],
      operational: ['Platform 2 shows a disputed destination. The operating team has a service identifier and its current working information.', 'Which information belongs to the operating team?', 'The operating team can establish the service and intended working through its own records. A platform message alone cannot establish the train’s movement authority.'],
      passengers: ['Passengers on platform 2 report contradictory text and announcements. A help-point caller cannot hear the platform announcement.', 'Which audience could a spoken correction miss?', 'People who cannot hear or reach that announcement need another accessible channel. The passenger information team needs agreed content and evidence of where it has reached.'],
      technical: ['The distribution server logged a message to platform 2. The station team still sees the old destination.', 'Where does the server evidence end?', 'The log establishes what the server recorded sending. The technical team needs evidence from the receiving endpoint and the displayed result to locate the discrepancy.'],
      review: ['A new photograph shows the intended text on platform 2. The cause remains under investigation and another screen has yet to be checked.', 'Which matters can an update distinguish?', 'The time and location of the confirmed display are known. The wider extent, technical cause and ownership of further checks remain separate entries in the common record.']
    }
  },
  'infrastructure-maintenance': {
    title: 'Water alongside the formation',
    stages: {
      observe: ['A patrol photograph shows standing water near a track drain after rain. There is a similar drain on the opposite side.', 'How can the next team find the same feature?', 'The track identifier, side, location reference, observation time and photograph direction distinguish the two drains and preserve the weather context.'],
      assess: ['The inlet is partly covered by leaves. No observation of the downstream outlet appears in the record.', 'Does the photograph establish the cause?', 'Debris is one candidate. Downstream blockage or high receiving water could also affect drainage. The asset specialist needs evidence along the drainage path.'],
      plan: ['The drain outlet lies outside the area shown in the proposed access sketch. The outlet discharges onto land managed by another party.', 'Which dependency could prevent a complete inspection?', 'The plan covers only part of the drainage path. The work planner needs to resolve access limits and the interface with the adjoining land manager.'],
      record: ['The team removed debris from the inlet and recorded a dry outlet on a day without rain.', 'What can the completion record demonstrate?', 'It documents the work and the observed condition that day. It gives little information about performance under the rainfall that prompted the report.'],
      review: ['After another storm, a photograph shows water at the same location. The new report lacks the time since rainfall ended.', 'What limits the comparison with the first photograph?', 'Water depth can change as runoff subsides. Comparable locations and weather timing help the reviewer judge whether the problem persists and who should investigate.'],
      handover: ['The inspection team has finished its visit. A follow-up drainage investigation remains open in the asset system.', 'Which handoffs have different purposes?', 'The worksite role needs the actual condition and any constraints at the end of the visit. The asset owner retains the investigation and its next review.']
    }
  },
  'work-protection': {
    title: 'Roof access on a shared depot road',
    stages: {
      boundary: ['A job names a train and a roof-mounted unit. The road has two work positions sharing a platform.', 'What does the train number leave ambiguous?', 'The job also needs a defined position, work area and interfaces with adjacent activity. A train number alone cannot establish which access arrangements apply.'],
      movement: ['A yard screen marks the assigned position occupied. The work record refers separately to movement protection.', 'What can occupancy establish about protection?', 'The indication describes occupancy within the detection or reporting boundary. It cannot by itself establish the movement controls required for people working there.'],
      energy: ['The work pack mentions roof access and traction supply. The roof unit also has an auxiliary feed and stored energy.', 'Why is a single supply indication insufficient?', 'The work boundary involves several energy sources and the access system. Each relevant hazard needs assessment under the site’s approved arrangements by competent people.'],
      indication: ['A remote display carries the expected symbol for the road, but its last update predates the current job.', 'Which evidence is missing from that symbol?', 'The symbol lacks a current, job-specific connection to the underlying state. Its source, age, quality and scope matter. A screen alone cannot establish safe access.'],
      communication: ['The incoming shift receives a list of open roof tasks. One work group is still assigned to the shared platform.', 'What could a task list fail to communicate?', 'Who remains involved, the precise extent of continuing arrangements and who holds each responsibility can be lost. Work status alone confers no permission to change those arrangements.']
    }
  }
};

export function attachProcessCases(processes) {
  for (const [id, study] of Object.entries(processes)) {
    const {title, stages} = cases[id];
    for (const step of study.steps) {
      const [example, question, feedback] = stages[step.id];
      step.syntheticCase = {title, example, question, feedback};
    }
  }
}
