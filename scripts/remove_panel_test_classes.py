"""Remove only the specifically requested Panel hosted class records, with a local backup."""
import os,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(ROOT/'backend'));os.environ.setdefault('DJANGO_SETTINGS_MODULE','config.settings')
import django
django.setup()
from django.conf import settings
from django.db import transaction
from django.db.models import Q
from django.core import serializers
from django.utils import timezone
from core.models import Session,Membership,Question,Response,MissReason

assert settings.DATABASES['default']['NAME']=='areyouthere','Only the project application database may be cleaned.'
target=Q(title__iexact='Panel hosted class')|Q(title__iexact='Panel hosed class')
with transaction.atomic():
    sessions=list(Session.objects.select_for_update().filter(target))
    print('Exact matching classes:',[{'id':s.pk,'title':s.title,'students':s.memberships.count(),'questions':s.questions.count()} for s in sessions])
    if '--remove' in sys.argv and sessions:
        ids=[s.pk for s in sessions]
        objects=[*sessions,*Membership.objects.filter(session_id__in=ids),*Question.objects.filter(session_id__in=ids),*Response.objects.filter(question__session_id__in=ids),*MissReason.objects.filter(question__session_id__in=ids)]
        folder=ROOT/'.runtime'/'backups';folder.mkdir(exist_ok=True,parents=True)
        backup=folder/f'panel-hosted-classes-{timezone.now().strftime("%Y%m%d-%H%M%S")}.json'
        backup.write_text(serializers.serialize('json',objects),encoding='utf-8')
        Session.objects.filter(pk__in=ids).delete()
        print(f'Removed {len(ids)} matching classes. Private recovery backup: {backup}')
