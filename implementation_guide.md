# 정밀 인지기능 진단 도구 - 구현 가이드

## 개요

본 문서는 Socionics Development Level 체계를 기반으로 한 정밀 인지기능 진단 도구의 설계 및 구현 방법을 상세히 설명합니다.

## 1. 이론적 배경

### 1.1 Socionics 기반 인지기능 체계

본 도구는 다음 이론적 틀을 기반으로 합니다:

- **8개 인지기능**: Ne, Ni, Se, Si, Te, Ti, Fe, Fi
- **4개 쿼드라(Quadra)**: Alpha, Beta, Gamma, Delta
- **Development Level**: 8단계 발달 수준 (I--- ~ IIII)
- **Energetics 체계**: 
  - Differentiation (J) vs Synthesis (P)
  - Proactive (e) vs Reactive (i)

### 1.2 핵심 개념

#### 인지 처리의 두 가지 근본 작동

**Differentiation (J - 분화)**
- 세계를 개별 단위로 분해
- 경계를 식별하고 구분을 만듦
- 정밀성을 추구

**Synthesis (P - 통합)**
- 정보를 일관된 전체로 통합
- 맥락, 패턴, 관계성을 봄
- 모호함을 수용

#### 에너지 방향

**Proactive (E - 외향적)**
- 에너지가 세계를 향해 흐름
- 탐색, 참여, 대상과의 상호작용
- 예: 행동하기, 실험하기, 아이디어 탐색

**Reactive (I - 내향적)**
- 에너지가 자아를 향해 흐름
- 보존, 분석, 기존 정보 평가
- 예: 성찰하기, 예측하기, 내적 일관성 검토

## 2. 문항 설계 원칙

### 2.1 단계적 접근 (Hierarchical Assessment)

평가는 다음 순서로 진행됩니다:

1. **Phase 1**: J vs P 결정 (12문항)
2. **Phase 2**: Je vs Ji 또는 Pe vs Pi 결정 (10문항)
3. **Phase 3**: N vs S 결정 (10문항)
4. **Phase 4**: 구체적 8개 기능 측정 (38문항)
5. **Phase 5**: Development Level 평가 (점수 패턴 분석)

### 2.2 문항 작성 원칙

**핵심 원칙**:
- 기능 이름(감정, 논리 등)을 직접 언급하지 않음
- 제공된 텍스트의 개념적 단위를 활용
- 구체적 행동, 선호, 인식 방식을 질문
- 각 문항은 특정 기능의 작동 방식을 측정

**가중치 시스템**:
- 3점: 핵심 변별 문항 (강력한 신호)
- 2점: 중간 변별 문항 (명확한 신호)
- 1점: 보조 변별 문항 (약한 신호)

### 2.3 문항 예시 분석

**J vs P 문항 예시**:
```
"새로운 정보를 접했을 때, 나는 주로"
A. 그것을 기존 범주에 분류하고 명확히 정의하려 한다 (J, 3점)
B. 다른 정보들과의 연결점을 찾고 전체 맥락을 파악하려 한다 (P, 3점)
```

**이 문항이 J/P를 측정하는 이유**:
- A는 Differentiation: "분류", "명확히 정의" - 경계 확립
- B는 Synthesis: "연결점", "전체 맥락" - 통합적 이해

**Ne 기능 특정 문항 예시**:
```
"아이디어를 다룰 때, 나는"
A. 끊임없이 새로운 가능성을 생성하고 연결한다 (Ne, 3점)
B. 하나의 주제를 깊이 파고든다 (other, 0점)
```

**이 문항이 Ne를 측정하는 이유**:
- "새로운 가능성 생성": Proactive synthesis in conceptual realm
- "연결": 개념적 영역에서의 능동적 생산
- Ne의 정의: "metaphysical action function"

## 3. 채점 알고리즘

### 3.1 점수 집계

각 응답에서 해당 기능에 가중치를 누적:

```python
scores = {
    'J': 0, 'P': 0,
    'Je': 0, 'Ji': 0,
    'Pe': 0, 'Pi': 0,
    'N': 0, 'S': 0,
    'Ne': 0, 'Ni': 0, 'Se': 0, 'Si': 0,
    'Te': 0, 'Ti': 0, 'Fe': 0, 'Fi': 0
}

for response in responses:
    function_type = response.function
    weight = response.weight
    scores[function_type] += weight
```

### 3.2 유형 결정 로직

#### Step 1: J vs P 결정
```python
is_j = scores['J'] > scores['P']
```

#### Step 2: Je/Ji 또는 Pe/Pi 결정
```python
if is_j:
    primary_j = 'Je' if scores['Je'] > scores['Ji'] else 'Ji'
else:
    primary_p = 'Pe' if scores['Pe'] > scores['Pi'] else 'Pi'
```

#### Step 3: N vs S 결정
```python
is_n = scores['N'] > scores['S']
```

#### Step 4: 구체적 지각 기능
```python
if is_n:
    perception = 'Ne' if scores['Ne'] > scores['Ni'] else 'Ni'
else:
    perception = 'Se' if scores['Se'] > scores['Si'] else 'Si'
```

#### Step 5: 판단 기능
```python
if is_j:
    if primary_j == 'Je':
        judgment = 'Te' if scores['Te'] > scores['Fe'] else 'Fe'
    else:
        judgment = 'Ti' if scores['Ti'] > scores['Fi'] else 'Fi'
```

#### Step 6: Conductor vs Reviser
```python
is_conductor = (is_j and primary_j == 'Je') or (not is_j and primary_p == 'Pi')
```

#### Step 7: Quadra 결정
```python
perception_type = 'NeSi' if perception in ['Ne', 'Si'] else 'SeNi'
judgment_type = 'FeTi' if judgment in ['Fe', 'Ti'] else 'TeFi'

quadra_map = {
    ('NeSi', 'FeTi'): 'Alpha',
    ('SeNi', 'FeTi'): 'Beta',
    ('SeNi', 'TeFi'): 'Gamma',
    ('NeSi', 'TeFi'): 'Delta'
}

quadra = quadra_map[(perception_type, judgment_type)]
```

#### Step 8: 우세/보조 기능
```python
if is_conductor:
    if judgment in ['Te', 'Fe']:  # Je
        dominant = judgment
        auxiliary = perception
    else:  # Pi
        dominant = perception
        auxiliary = judgment
else:  # Reviser
    if judgment in ['Ti', 'Fi']:  # Ji
        dominant = judgment
        auxiliary = perception
    else:  # Pe
        dominant = perception
        auxiliary = judgment

cognitive_type = f"{dominant}{auxiliary}"
```

### 3.3 Development Level 계산

Development Level은 각 기능의 발달 정도를 평가합니다:

```python
total_possible = 15  # 각 기능당 최대 점수 (3점 x 5문항)
primary_ratio = scores[dominant] / total_possible
secondary_ratio = scores[auxiliary] / total_possible

if primary_ratio > 0.8 and secondary_ratio > 0.8:
    dev_level = 'IIII'
elif primary_ratio > 0.7 and secondary_ratio > 0.6:
    dev_level = 'I-II'
elif primary_ratio > 0.6 and secondary_ratio > 0.5:
    dev_level = 'II-I'
elif primary_ratio > 0.5:
    dev_level = 'III-'
elif primary_ratio > 0.4:
    dev_level = 'I--I'
elif secondary_ratio > 0.4:
    dev_level = 'I-I-'
elif primary_ratio > 0.3:
    dev_level = 'II--'
else:
    dev_level = 'I---'
```

### 3.4 Development Level 해석

| Level | 설명 |
|-------|------|
| I--- | 초기 단계: 주 기능 발달 시작 |
| II-- | 주 기능 강화 |
| I-I- | 보조 기능 발달 시작 |
| I--I | 3차 기능 인식 |
| III- | 주 기능 숙련 |
| II-I | 주-보조 통합 |
| I-II | 보조 기능 강화 |
| IIII | 전체 기능 균형 발달 |

## 4. 구현 방법

### 4.1 Python 구현 (오프라인 평가)

**필요 라이브러리**:
```bash
pip install python-docx
```

**사용 방법**:
```python
from cognitive_assessment import CognitiveAssessment

# 평가 객체 생성
assessment = CognitiveAssessment()

# 응답 수집 (예시)
responses = {
    0: 0,  # 문항 0에서 선택지 A 선택
    1: 1,  # 문항 1에서 선택지 B 선택
    # ... 80개 문항 모두 응답
}

# 결과 계산
result = assessment.calculate_results(responses)

print(f"쿼드라: {result['quadra']}")
print(f"인지 유형: {result['cognitive_type']}")
print(f"Development Level: {result['development_level']}")
print(f"전체 유형: {result['full_type']}")
```

### 4.2 웹 구현

**파일 구조**:
```
/
├── cognitive_assessment_web.html  # 메인 HTML
├── assessment_logic.js            # JavaScript 로직
└── assessment_structure.json      # 문항 데이터 (옵션)
```

**배포 방법**:
1. 모든 파일을 웹 서버에 업로드
2. HTML 파일을 브라우저에서 열기
3. 사용자가 온라인으로 평가 진행

**장점**:
- 즉각적인 결과 제공
- 사용자 친화적 인터페이스
- 진행률 표시
- 반응형 디자인 (모바일 지원)

### 4.3 Excel 구현 (선택사항)

스프레드시트로 구현하려면:
1. 문항을 행에 나열
2. 응답을 입력 열에 기록
3. 점수 계산을 수식으로 자동화
4. 조건부 논리로 유형 결정

## 5. 결과 해석 가이드

### 5.1 Quadra 특성

**Alpha (Ne/Si + Fe/Ti)**:
- 수평적 조율
- 빈번한 재보정
- 개념적 교차 비교
- 분산된 참여
- 낮은 구조적 위계

**Beta (Se/Ni + Fe/Ti)**:
- 수직적 조율
- 전략적 통합
- 방향성 중심 조직화
- 안정적 중앙집중화
- 내적 일관성 강조

**Gamma (Se/Ni + Te/Fi)**:
- 계층적 실용주의
- 인과관계 강조
- 측정 가능한 결과
- 일관된 개인 방향성
- 효율성 중시

**Delta (Ne/Si + Te/Fi)**:
- 분산된 경험주의
- 반복적 수정
- 모듈식 조직화
- 기능적 일관성
- 점진적 최적화

### 5.2 인지 유형 해석

각 유형은 두 기능의 조합으로 독특한 인지 패턴을 만듭니다:

**NeTi**: 개념 탐색 + 논리 분석
- 새로운 아이디어 생성과 내적 일관성 추구
- 창의적이면서 체계적

**TiNe**: 논리 체계 + 개념 탐색
- 정밀한 사고를 기반으로 창의적 연결
- 체계적이면서 유연

*[다른 유형들도 유사하게 해석]*

## 6. 활용 방안

### 6.1 개인 발달

- 자신의 인지 패턴 이해
- 강점과 약점 파악
- Development Level에 따른 성장 방향 설정

### 6.2 팀 구성

- 팀원들의 인지 스타일 이해
- 보완적 기능 조합
- 의사소통 방식 최적화

### 6.3 교육 및 코칭

- 개인 맞춤형 학습 전략
- 효과적인 의사소통 방법 개발
- 리더십 스타일 이해

### 6.4 연구 목적

- 인지 기능 연구
- 성격 유형학 연구
- Development 패턴 분석

## 7. 제한사항 및 주의사항

### 7.1 도구의 한계

- 자기보고식 평가의 한계
- 문화적 편향 가능성
- 상황에 따른 변동성

### 7.2 사용 주의사항

- 진단 도구가 아닌 자기 이해 도구로 활용
- 결과를 절대적으로 해석하지 말 것
- 전문가 상담과 병행 권장

### 7.3 개선 방향

- 더 많은 문항으로 신뢰도 향상
- 문화적 타당도 검증
- 종단 연구를 통한 Development Level 검증

## 8. 기술적 세부사항

### 8.1 문항 무작위화

모든 구현에서 문항 순서를 무작위로 섞어 순서 효과를 최소화:

```python
import random
shuffled_questions = random.sample(questions, len(questions))
```

### 8.2 응답 저장

응답을 딕셔너리로 저장하여 문항 인덱스와 선택지 매칭:

```python
responses = {
    question_index: selected_option_index
}
```

### 8.3 결과 검증

결과의 일관성을 확인하기 위한 체크:
- 모든 필수 기능의 점수가 유효한 범위 내인지
- Quadra 결정이 기능 조합과 일치하는지
- Development Level이 점수 패턴과 부합하는지

## 9. FAQ

**Q: 모든 문항에 답해야 하나요?**
A: 네, 정확한 결과를 위해 80개 문항 모두에 답하는 것이 권장됩니다.

**Q: 결과가 바뀔 수 있나요?**
A: Development는 시간에 따라 변화할 수 있으므로, 주기적으로 재평가하는 것이 유용합니다.

**Q: 어느 쪽에도 해당하지 않으면?**
A: 더 자주 나타나는 패턴이나 더 자연스러운 쪽을 선택하세요.

**Q: 결과를 어떻게 활용하나요?**
A: 자기 이해의 도구로 활용하되, 절대적 라벨로 보지 마세요.

## 10. 참고 문헌

- Jung, C.G. - Psychological Types
- Socionics 이론 (Augusta, A.)
- Talking With Famous People - Energetics Model
- Provided text: endproduct.docx

---

**문의 및 피드백**:
본 도구의 개선을 위한 제안이나 문의사항이 있으시면 피드백을 제공해 주세요.

**버전**: 1.0
**최종 수정**: 2026-01-09
