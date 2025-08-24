from django.urls import path
from academic.views import exam_results_view, admissions_process_view

urlpatterns = [
    path('exam_results/', exam_results_view, name='exam_results'),
    path('exam_results/<int:year>/', exam_results_view, name='exam_results_year'),
    path('admissions_process/', admissions_process_view, name='admissions_process'),
]

