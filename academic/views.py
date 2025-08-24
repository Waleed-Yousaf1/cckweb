# views.py
from django.shortcuts import render, get_object_or_404
from django.http import Http404
from django.utils.safestring import mark_safe
from .models import SSCResults, HSCResults
from datetime import datetime


def exam_results_view(request, year=None):
    if year is None:
        year = datetime.now().year

    try:
        ssc_results = SSCResults.objects.get(year=year)
    except SSCResults.DoesNotExist:
        ssc_results = None

    try:
        hsc_results = HSCResults.objects.get(year=year)
    except HSCResults.DoesNotExist:
        hsc_results = None

    if not ssc_results and not hsc_results:
        raise Http404(f"No exam results found for year {year}")

    ssc_html = generate_ssc_html(ssc_results) if ssc_results else None
    hsc_html = generate_hsc_html(hsc_results) if hsc_results else None

    return render(request, 'academic/exam_results.html', {
        'year': year,
        'ssc_html': ssc_html,
        'hssc_html': hsc_html,
        'ssc_results': ssc_results,
        'hssc_results': hsc_results,
    })


def generate_ssc_html(ssc_results):
    """Generate HTML for SSC results from database data"""

    # Get position holders
    position_holders = ssc_results.position_holders.all()

    # Generate position holders HTML
    position_holders_html = ""
    for holder in position_holders:
        position_text = get_position_text(holder.position)
        position_holders_html += f"""
        <li>
          <strong>{position_text} Position:</strong><br>
          Cadet {holder.name} ({holder.house})<br>
          Marks Obtained: <strong>{holder.marks_display}</strong>
        </li>"""

    # Get class results
    class_results = ssc_results.class_results.all()

    # Generate table rows
    table_rows = ""
    for result in class_results:
        row_style = 'style="background-color: #f7f7f7;"' if result.class_level == 'IX' else ''
        table_rows += f"""
        <tr {row_style}>
          <td style="padding: 10px; border: 1px solid #ccc;">{result.class_level}</td>
          <td style="padding: 10px; border: 1px solid #ccc;">{format_table_value(result.appeared)}</td>
          <td style="padding: 10px; border: 1px solid #ccc;">{format_table_value(result.passed)}</td>
          <td style="padding: 10px; border: 1px solid #ccc;">{format_table_value(result.a_plus)}</td>
          <td style="padding: 10px; border: 1px solid #ccc;">{format_table_value(result.a_grade)}</td>
          <td style="padding: 10px; border: 1px solid #ccc;">{format_table_value(result.b_grade)}</td>
          <td style="padding: 10px; border: 1px solid #ccc;">{format_table_value(result.c_grade)}</td>
          <td style="padding: 10px; border: 1px solid #ccc;">{format_table_value(result.d_grade)}</td>
          <td style="padding: 10px; border: 1px solid #ccc;">{result.top_positions or '-'}</td>
        </tr>"""

    html = f"""<div style="padding: 10px; background-color: #f5f5f5; font-family: sans-serif;">
  <h3><strong>Cadet College Kohat Triumphs with Top Positions in SSC Examination</strong></h3>
  <p>This year, Cadet College Kohat achieved distinction in the SSC exams, with its cadets claiming the top positions in the Kohat Board.</p>

  <h3>Top Achievers:</h3>
  <ul>
    {position_holders_html}
  </ul>

  <h3 style="margin-top: 30px;">Result Breakdown for SSC – {ssc_results.year}:</h3>

  <table style="width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 15px;">
    <thead style="background-color: #080c2f; color: white;">
      <tr>
        <th style="padding: 10px; border: 1px solid #ccc;">CLASS</th>
        <th style="padding: 10px; border: 1px solid #ccc;">APPEARED</th>
        <th style="padding: 10px; border: 1px solid #ccc;">PASS</th>
        <th style="padding: 10px; border: 1px solid #ccc;">A+</th>
        <th style="padding: 10px; border: 1px solid #ccc;">A</th>
        <th style="padding: 10px; border: 1px solid #ccc;">B</th>
        <th style="padding: 10px; border: 1px solid #ccc;">C</th>
        <th style="padding: 10px; border: 1px solid #ccc;">D</th>
        <th style="padding: 10px; border: 1px solid #ccc;">TOP 3 POSITIONS</th>
      </tr>
    </thead>
    <tbody>
      {table_rows}
    </tbody>
  </table>
</div>"""

    return mark_safe(html)


def generate_hsc_html(hsc_results):
    """Generate HTML for HSC results from database data"""

    # Get position holders grouped by group
    position_holders = hsc_results.position_holders.all()
    groups = {}

    for holder in position_holders:
        if holder.group not in groups:
            groups[holder.group] = []
        groups[holder.group].append(holder)

    # Generate group sections HTML
    group_sections_html = ""

    group_titles = {
        'pre_medical': 'Pre-Medical Group',
        'pre_engineering': 'Pre-Engineering Group',
        'computer_science': 'Computer Science Group'
    }

    for group_key in ['pre_medical', 'pre_engineering', 'computer_science']:
        if group_key in groups:
            group_title = group_titles[group_key]
            group_holders_html = ""

            for holder in groups[group_key]:
                position_text = get_position_text(holder.position)
                group_holders_html += f"""
                <li>
                  <strong>{position_text} Position:</strong><br>
                  Cadet {holder.name} ({holder.house})<br>
                  Marks Obtained: <strong>{holder.marks_display}</strong>
                </li>"""

            group_sections_html += f"""
            <h3>{group_title}:</h3>
            <ul>
              {group_holders_html}
            </ul>"""

    # Get class results
    class_results = hsc_results.class_results.all()

    # Generate table rows
    table_rows = ""
    for result in class_results:
        row_style = 'style="background-color: #f7f7f7;"' if result.class_level == 'XI' else ''
        table_rows += f"""
        <tr {row_style}>
          <td style="padding: 10px; border: 1px solid #ccc;">{result.class_level}</td>
          <td style="padding: 10px; border: 1px solid #ccc;">{format_table_value(result.appeared)}</td>
          <td style="padding: 10px; border: 1px solid #ccc;">{format_table_value(result.passed)}</td>
          <td style="padding: 10px; border: 1px solid #ccc;">{format_table_value(result.a_plus)}</td>
          <td style="padding: 10px; border: 1px solid #ccc;">{format_table_value(result.a_grade)}</td>
          <td style="padding: 10px; border: 1px solid #ccc;">{format_table_value(result.b_grade)}</td>
          <td style="padding: 10px; border: 1px solid #ccc;">{format_table_value(result.c_grade)}</td>
          <td style="padding: 10px; border: 1px solid #ccc;">{format_table_value(result.d_grade)}</td>
          <td style="padding: 10px; border: 1px solid #ccc;">{result.top_positions or '-'}</td>
        </tr>"""

    html = f"""<div style="padding: 20px; background-color: #f5f5f5; font-family: sans-serif;">
  <h3><strong>Cadet College Kohat Dominates in HSSC Examination with Top Positions</strong></h3>
  <p>Cadet College Kohat has also made a stellar mark in the HSSC (Higher Secondary School Certificate) exams, securing top positions across different academic groups.</p>

  {group_sections_html}

  <h3 style="margin-top: 30px;">Result Breakdown for HSSC – {hsc_results.year}:</h3>

  <table style="width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 15px;">
    <thead style="background-color: #080c2f; color: white;">
      <tr>
        <th style="padding: 10px; border: 1px solid #ccc;">CLASS</th>
        <th style="padding: 10px; border: 1px solid #ccc;">APPEARED</th>
        <th style="padding: 10px; border: 1px solid #ccc;">PASS</th>
        <th style="padding: 10px; border: 1px solid #ccc;">A+</th>
        <th style="padding: 10px; border: 1px solid #ccc;">A</th>
        <th style="padding: 10px; border: 1px solid #ccc;">B</th>
        <th style="padding: 10px; border: 1px solid #ccc;">C</th>
        <th style="padding: 10px; border: 1px solid #ccc;">D</th>
        <th style="padding: 10px; border: 1px solid #ccc;">TOP 3 POSITIONS</th>
      </tr>
    </thead>
    <tbody>
      {table_rows}
    </tbody>
  </table>
</div>"""

    return mark_safe(html)


def format_table_value(value):
    """Format table values, return dash for None/empty values"""
    return str(value) if value is not None else '-'


def get_position_text(position):
    """Convert position number to ordinal text"""
    if position == 1:
        return '1st'
    elif position == 2:
        return '2nd'
    elif position == 3:
        return '3rd'
    else:
        return f'{position}th'



def admissions_process_view(request):
    return render(request, 'academic/admissions_process.html', {})


