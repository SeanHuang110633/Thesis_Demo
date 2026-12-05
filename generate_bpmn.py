"""Build the three fixed BPMN 2.0 diagrams used by the demo."""
from pathlib import Path
from xml.etree.ElementTree import Element, SubElement, ElementTree, register_namespace

B='http://www.omg.org/spec/BPMN/20100524/MODEL'
D='http://www.omg.org/spec/BPMN/20100524/DI'
C='http://www.omg.org/spec/DD/20100524/DC'
I='http://www.omg.org/spec/DD/20100524/DI'
register_namespace('bpmn',B); register_namespace('bpmndi',D); register_namespace('dc',C); register_namespace('di',I)
def q(ns,name): return '{'+ns+'}'+name
def make(version):
    root=Element(q(B,'definitions'),{'id':f'Definitions_V{version}','targetNamespace':'https://example.org/bpmn-demo'})
    process=SubElement(root,q(B,'process'),{'id':f'Process_V{version}','name':'收料主管審核','isExecutable':'false'})
    nodes={
      'Start':('startEvent','開始',40,190,36,36),
      'Task_Submit':('task','提交申請',120,175,110,66),
      'Task_NotifyWarehouse':('task','通知倉庫主管',280,175,110,66),
      'Task_WarehouseReview':('task','倉庫主管審核',440,175,110,66),
      'Gateway_Warehouse':('exclusiveGateway','核准？',600,183,50,50),
      'Task_Stock':('task','完成入庫',version==1 and 830 or 1280,175,110,66),
      'End_Complete':('endEvent','完成',version==1 and 1010 or 1460,190,36,36),
      'Task_NotifyApplicant':('task','通知申請人修改',600,380,120,66),
      'Task_Revise':('task','修改資料',330,380,110,66),
    }
    if version>1:
      nodes.update({
        'Gateway_Amount':('exclusiveGateway',f'超過 {100000 if version==2 else 50000} THB？',760,183,50,50),
        'Task_NotifyFinance':('task','通知財務主管',860,340,110,66),
        'Task_FinanceReview':('task','財務主管審核',1020,340,110,66),
        'Gateway_Finance':('exclusiveGateway','核准？',1180,348,50,50),
      })
    if version==3:
      nodes.update({'Timer_Finance24h':('boundaryEvent','24 小時',1060,395,36,36),
                    'Task_Remind':('task','發送一次提醒',1030,510,110,66),
                    'End_Reminder':('endEvent','提醒結束',1230,525,36,36)})
    for key,(kind,name,x,y,w,h) in nodes.items():
      attrs={'id':key,'name':name}
      if key=='Timer_Finance24h': attrs.update({'attachedToRef':'Task_FinanceReview','cancelActivity':'false'})
      node=SubElement(process,q(B,kind),attrs)
      if key=='Timer_Finance24h':
        definition=SubElement(node,q(B,'timerEventDefinition'),{'id':'TimerDefinition_Finance24h'})
        SubElement(definition,q(B,'timeDuration')).text='PT24H'
    flows=[('Start','Task_Submit',''),('Task_Submit','Task_NotifyWarehouse',''),('Task_NotifyWarehouse','Task_WarehouseReview',''),('Task_WarehouseReview','Gateway_Warehouse',''),('Gateway_Warehouse','Task_NotifyApplicant','退回'),('Task_NotifyApplicant','Task_Revise',''),('Task_Revise','Task_Submit','重新提交'),('Task_Stock','End_Complete','')]
    if version==1: flows.append(('Gateway_Warehouse','Task_Stock','核准'))
    else: flows += [('Gateway_Warehouse','Gateway_Amount','核准'),('Gateway_Amount','Task_Stock','未超過'),('Gateway_Amount','Task_NotifyFinance','超過'),('Task_NotifyFinance','Task_FinanceReview',''),('Task_FinanceReview','Gateway_Finance',''),('Gateway_Finance','Task_Stock','核准'),('Gateway_Finance','Task_NotifyApplicant','退回')]
    if version==3: flows += [('Timer_Finance24h','Task_Remind',''),('Task_Remind','End_Reminder','')]
    for n,(source,target,name) in enumerate(flows,1):
      a={'id':f'Flow_{source}_{target}','sourceRef':source,'targetRef':target}
      if name:a['name']=name
      SubElement(process,q(B,'sequenceFlow'),a)
    diagram=SubElement(root,q(D,'BPMNDiagram'),{'id':f'Diagram_V{version}'})
    plane=SubElement(diagram,q(D,'BPMNPlane'),{'id':f'Plane_V{version}','bpmnElement':f'Process_V{version}'})
    for key,(_,_,x,y,w,h) in nodes.items():
      shape=SubElement(plane,q(D,'BPMNShape'),{'id':f'Shape_{key}','bpmnElement':key})
      SubElement(shape,q(C,'Bounds'),{'x':str(x),'y':str(y),'width':str(w),'height':str(h)})
    for source,target,_ in flows:
      _,_,sx,sy,sw,sh=nodes[source]; _,_,tx,ty,tw,th=nodes[target]
      # Use explicit elbows for returning and branching paths.
      if source=='Task_Revise': points=[(sx,sy+sh//2),(sx-105,sy+sh//2),(sx-105,sy-200),(120,sy-200)]
      elif source=='Gateway_Finance' and target=='Task_NotifyApplicant': points=[(sx+sw//2,sy+sh),(sx+sw//2,470),(tx+tw,470),(tx+tw,ty+th//2)]
      elif target=='Task_NotifyApplicant': points=[(sx+sw//2,sy+sh),(sx+sw//2,sy+sh+50),(tx+tw//2,sy+sh+50),(tx+tw//2,ty)]
      elif target=='Task_Stock' and source=='Gateway_Finance': points=[(sx+sw//2,sy),(sx+sw//2,sy-70),(tx+tw//2,sy-70),(tx+tw//2,ty+th)]
      elif target=='Task_NotifyFinance': points=[(sx+sw//2,sy+sh),(sx+sw//2,ty+sh//2),(tx,ty+sh//2)]
      elif source=='Timer_Finance24h': points=[(sx+sw//2,sy+sh),(sx+sw//2,ty)]
      elif source=='Task_Remind': points=[(sx+sw,sy+sh//2),(tx,ty+th//2)]
      elif sy==ty or abs((sy+sh//2)-(ty+th//2))<20: points=[(sx+sw,sy+sh//2),(tx,ty+th//2)] if sx<tx else [(sx,sy+sh//2),(tx+tw,ty+th//2)]
      else: points=[(sx,sy+sh//2),(tx+tw,ty+th//2)]
      edge=SubElement(plane,q(D,'BPMNEdge'),{'id':f'Edge_{source}_{target}','bpmnElement':f'Flow_{source}_{target}'})
      for x,y in points: SubElement(edge,q(I,'waypoint'),{'x':str(x),'y':str(y)})
    out=Path(__file__).parent/'frontend'/'public'/'bpmn'/f'v{version}.bpmn'; out.parent.mkdir(parents=True,exist_ok=True)
    ElementTree(root).write(out,encoding='utf-8',xml_declaration=True)
for version in (1,2,3): make(version)
