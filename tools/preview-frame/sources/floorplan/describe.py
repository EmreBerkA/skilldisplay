import json,glob,sys
N={
'scr/brd.js':('The big board','Shows skiers whether the mountain is open, how deep the snow is and how many people are waiting.'),
'scr/hut.js':('Lift hut screen','The start, stop and red emergency buttons in the lift hut.'),
'scr/dsk.js':('Ticket desk','Sells a one-day pass and shows its code.'),
'scr/gate.js':('Gate light','Turns green when a pass is valid and red when it is not.'),
'srv.js':('Front door','Starts the server, connects every part and sets the daily routine going.'),
'lib/pin.js':('Staff PIN check','Lets a change through only with a staff PIN.'),
'rt/lft.js':('Lift requests','Passes on requests to start or stop one lift, or all of them.'),
'rt/gts.js':('Gate requests','Passes on scans, pass sales and queue counts.'),
'rt/mtn_rt.js':('Open today?','Tells any screen whether the mountain is open.'),
'lifts/ctl_v3.js':('Lift control','Starts a lift only if the mountain is open, and slows or stops it.'),
'lifts/mtr.js':('Motor signals','Sends the speed to the real lift motors and switches the snow fans.'),
'lifts/estp.js':('Emergency stop','Stops all four lifts at once and writes down why.'),
'lifts/tmp_g.js':("Gary's lunch",'Stops lift 3 every day at 12:20, for 40 minutes.'),
'lifts/chk_am.js':('Morning check','Runs every lift slowly at 7:30, then marks it as checked.'),
'gates/scn.js':('Pass check','Checks that a pass is still valid and records the ride.'),
'gates/tkt_old2.js':('Pass sales','Makes a new pass, valid for the days that were paid for.'),
'gates/cnt.js':('Queue counter','Counts riders in the last ten minutes and slows a quiet lift.'),
'wx/wnd2.js':('Wind watch','Reads the strongest gust and stops every lift above 70.'),
'wx/snwcalc.js':('Snow depth',"Averages today's snow stakes, in centimetres."),
'wx/gun_nite.js':('Night snow','Runs the north snow fan when it is cold, calm and the snow is thin.'),
'lib/mstr.js':('Do we open?','Opens the mountain if the wind is low, the snow is deep and every lift passed its check.'),
'jobs/crn.js':('Daily timetable','Sets off the morning check, the evening report, the night snow and one stop at 12:20.'),
'jobs/rpt.js':('Evening report','Emails the office how many people rode each lift.'),
'lib/db1.js':('Record book','Reads and writes everything the mountain remembers.'),
}
R={'POST /api/lifts/:id/start':('Start a lift','Starts one lift, if the mountain is open.'),'POST /api/lifts/:id/stop':('Stop a lift','Stops one lift.'),'POST /api/lifts/stop-all':('Stop everything','Stops all four lifts at once.'),'POST /api/gates/scan':('Scan a pass','Says yes or no at the gate.'),'POST /api/gates/passes':('Sell a pass','Makes a new pass and returns its code.'),'GET /api/gates/queue/:gate':('Queue length','Says how many people rode from a gate in the last ten minutes.'),'GET /api/mountain/today':('Open today','Says whether the mountain is open, with wind and snow.')}
for p in glob.glob('floorplan/descriptions/*.json'):
    d=json.load(open(p))
    for k in d.get('files',{}): d['files'][k]={'name':N[k][0],'description':N[k][1]}
    for k in d.get('routes',{}): d['routes'][k]={'name':R[k][0],'description':R[k][1]}
    json.dump(d,open(p,'w'),indent=1,ensure_ascii=False)
