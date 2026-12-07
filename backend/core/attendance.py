from decimal import Decimal, ROUND_HALF_UP

def attendance_data(session,cells,questions,now):
    from .services import effective_close
    from .timing import recovery
    by_id={q.pk:q for q in questions}
    finished=[c for c in cells if c['participation']!='not_eligible' and effective_close(by_id[c['question_id']]) and effective_close(by_id[c['question_id']])<=now]
    total=len(finished)
    missed=sum(c['participation']=='missed' for c in finished)
    excused=sum(c['participation']=='missed' and c['reason'] is not None and c['reason']['status']=='accepted' for c in finished)
    counted=missed-excused if session.attendance_excuse_misses else missed
    percent=float((Decimal(counted)*100/total).quantize(Decimal('0.01'),rounding=ROUND_HALF_UP)) if total else None
    # Classify with exact counts, never the rounded display percentage.
    status='pending' if not total or session.attendance_miss_limit is None else 'present' if counted*100<=session.attendance_miss_limit*total else 'absent'
    recovery_pending=any(recovery(by_id[c['question_id']])[1] and recovery(by_id[c['question_id']])[1]>now and c['participation']=='missed' and not c['reason'] for c in finished)
    review_pending=any(c['reason'] and c['reason']['status']=='pending' for c in finished)
    return {'completed':total,'answered':sum(c['participation']=='answered' for c in finished),'missed':missed,'excused':excused,'counted_misses':counted,'miss_percent':percent,'status':status,'provisional':session.status!='ended' or bool(recovery_pending or review_pending)}
