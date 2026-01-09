// 인지기능 진단 도구 JavaScript 로직 (수정 버전)
// 올바른 계층적 결정 구조 반영

// 평가 상태 관리
let currentQuestionIndex = 0;
let responses = {};
let questions = [];

// 기능 축 정의 (1차-4차 대립)
const opposingAxes = {
    'Te': 'Fi', 'Fi': 'Te',
    'Ti': 'Fe', 'Fe': 'Ti',
    'Ne': 'Si', 'Si': 'Ne',
    'Ni': 'Se', 'Se': 'Ni'
};

// 문항 데이터 (포함 관계 정확히 반영)
const questionData = [
    // Phase 1: J vs P - 12문항
    {
        text: '새로운 정보를 접했을 때, 나는 주로',
        options: [
            { label: 'A', text: '그것을 기존 범주에 분류하고 명확히 정의하려 한다', scores: {'J': 3} },
            { label: 'B', text: '다른 정보들과의 연결점을 찾고 전체 맥락을 파악하려 한다', scores: {'P': 3} }
        ]
    },
    {
        text: '복잡한 상황에 직면했을 때, 나는',
        options: [
            { label: 'A', text: '구성요소들을 구분하고 각각을 별도로 다룬다', scores: {'J': 3} },
            { label: 'B', text: '전체 흐름 속에서 패턴과 관계성을 우선 본다', scores: {'P': 3} }
        ]
    },
    {
        text: '의사결정 과정에서 나는',
        options: [
            { label: 'A', text: '명확한 기준을 세우고 각 선택지를 평가한다', scores: {'J': 3} },
            { label: 'B', text: '여러 가능성을 열어두고 상황에 따라 유연하게 접근한다', scores: {'P': 3} }
        ]
    },
    {
        text: '개념을 이해할 때, 나는',
        options: [
            { label: 'A', text: '정확한 정의와 경계를 먼저 확립한다', scores: {'J': 3} },
            { label: 'B', text: '맥락 안에서 그것이 어떻게 작동하는지를 본다', scores: {'P': 3} }
        ]
    },
    {
        text: '작업 환경에서 나는',
        options: [
            { label: 'A', text: '체계적인 구조와 명확한 역할 구분을 선호한다', scores: {'J': 2} },
            { label: 'B', text: '유연성과 적응적 변화를 더 편하게 느낀다', scores: {'P': 2} }
        ]
    },
    {
        text: '정보를 조직할 때, 나는',
        options: [
            { label: 'A', text: '카테고리를 만들고 각 항목을 분류한다', scores: {'J': 2} },
            { label: 'B', text: '연결망을 만들어 관계를 시각화한다', scores: {'P': 2} }
        ]
    },
    {
        text: '문제 해결 시, 나는',
        options: [
            { label: 'A', text: '단계별로 쪼개서 하나씩 해결한다', scores: {'J': 2} },
            { label: 'B', text: '전체를 보면서 여러 각도로 접근한다', scores: {'P': 2} }
        ]
    },
    {
        text: '논쟁 상황에서, 나는',
        options: [
            { label: 'A', text: '명확한 근거와 논리적 구조를 중시한다', scores: {'J': 2} },
            { label: 'B', text: '다양한 관점과 맥락적 이해를 강조한다', scores: {'P': 2} }
        ]
    },
    {
        text: '계획을 세울 때, 나는',
        options: [
            { label: 'A', text: '세부 단계와 기준점을 명확히 한다', scores: {'J': 2} },
            { label: 'B', text: '큰 방향을 잡고 상황에 맞춰 조정한다', scores: {'P': 2} }
        ]
    },
    {
        text: '모호함에 대해, 나는',
        options: [
            { label: 'A', text: '명확성을 확보하기 위해 질문하고 규정한다', scores: {'J': 2} },
            { label: 'B', text: '여러 해석의 여지를 남겨두는 것이 자연스럽다', scores: {'P': 2} }
        ]
    },
    {
        text: '학습 과정에서, 나는',
        options: [
            { label: 'A', text: '체계적 구조 안에서 단계적으로 배우는 것을 선호한다', scores: {'J': 1} },
            { label: 'B', text: '연결고리를 발견하며 통합적으로 이해하는 것을 선호한다', scores: {'P': 1} }
        ]
    },
    {
        text: '일상에서 나는',
        options: [
            { label: 'A', text: '명확한 경계와 규칙이 있으면 편안하다', scores: {'J': 1} },
            { label: 'B', text: '가변성과 열린 가능성 속에서 편안하다', scores: {'P': 1} }
        ]
    },
    
    // Phase 2: Je vs Ji - 10문항
    {
        text: '목표를 설정할 때, 나는',
        options: [
            { label: 'A', text: '외부 결과와 실질적 영향에 초점을 맞춘다', scores: {'J': 3, 'Je': 3} },
            { label: 'B', text: '내적 기준과 일관성에 더 신경 쓴다', scores: {'J': 3, 'Ji': 3} }
        ]
    },
    {
        text: '판단을 내릴 때, 나는',
        options: [
            { label: 'A', text: '그것이 실제로 어떤 변화를 만드는지를 본다', scores: {'J': 3, 'Je': 3} },
            { label: 'B', text: '내부 논리나 가치와 부합하는지를 먼저 확인한다', scores: {'J': 3, 'Ji': 3} }
        ]
    },
    {
        text: '조직 내에서 나는',
        options: [
            { label: 'A', text: '시스템을 조율하고 결과를 달성하는 데 에너지를 쓴다', scores: {'J': 3, 'Je': 3} },
            { label: 'B', text: '기준을 명확히 하고 원칙을 검토하는 데 집중한다', scores: {'J': 3, 'Ji': 3} }
        ]
    },
    {
        text: '평가를 할 때, 나는',
        options: [
            { label: 'A', text: '측정 가능한 결과와 효율성을 중시한다', scores: {'J': 2, 'Je': 2} },
            { label: 'B', text: '내적 일관성과 정합성을 더 중요하게 본다', scores: {'J': 2, 'Ji': 2} }
        ]
    },
    {
        text: '책임을 질 때, 나는',
        options: [
            { label: 'A', text: '외부에 대한 실행과 성과를 책임진다', scores: {'J': 2, 'Je': 2} },
            { label: 'B', text: '나 자신의 기준과 원칙에 대해 책임진다', scores: {'J': 2, 'Ji': 2} }
        ]
    },
    {
        text: '비판을 받을 때, 나는',
        options: [
            { label: 'A', text: '결과가 좋지 않았다는 지적에 더 반응한다', scores: {'J': 2, 'Je': 2} },
            { label: 'B', text: '논리나 원칙이 잘못됐다는 지적에 더 반응한다', scores: {'J': 2, 'Ji': 2} }
        ]
    },
    {
        text: '에너지 방향에서, 나는',
        options: [
            { label: 'A', text: '외부 세계를 조직하고 영향을 미치는 쪽으로 향한다', scores: {'J': 2, 'Je': 2} },
            { label: 'B', text: '내부 체계를 정리하고 검토하는 쪽으로 향한다', scores: {'J': 2, 'Ji': 2} }
        ]
    },
    {
        text: '의사소통에서, 나는',
        options: [
            { label: 'A', text: '방향을 제시하고 행동을 촉구하는 경향이 있다', scores: {'J': 1, 'Je': 1} },
            { label: 'B', text: '관점을 명료화하고 정확성을 확인하는 경향이 있다', scores: {'J': 1, 'Ji': 1} }
        ]
    },
    {
        text: '만족감을 느낄 때, 나는',
        options: [
            { label: 'A', text: '목표를 달성하고 가시적 결과를 낸 후다', scores: {'J': 1, 'Je': 1} },
            { label: 'B', text: '내적으로 정합성을 확인하고 명료해진 후다', scores: {'J': 1, 'Ji': 1} }
        ]
    },
    {
        text: '협업 시, 나는',
        options: [
            { label: 'A', text: '역할을 배분하고 진행을 조율하는 역할을 한다', scores: {'J': 1, 'Je': 1} },
            { label: 'B', text: '기준을 확립하고 모순을 지적하는 역할을 한다', scores: {'J': 1, 'Ji': 1} }
        ]
    },
    
    // Phase 3: Pe vs Pi - 10문항
    {
        text: '새로운 환경에 들어갔을 때, 나는',
        options: [
            { label: 'A', text: '즉각적으로 탐색하고 실시간으로 적응한다', scores: {'P': 3, 'Pe': 3} },
            { label: 'B', text: '관찰하며 내적 프레임워크와 비교한다', scores: {'P': 3, 'Pi': 3} }
        ]
    },
    {
        text: '정보 수집 시, 나는',
        options: [
            { label: 'A', text: '새로운 것, 변화하는 것을 계속 추구한다', scores: {'P': 3, 'Pe': 3} },
            { label: 'B', text: '축적된 지식과 패턴을 활용한다', scores: {'P': 3, 'Pi': 3} }
        ]
    },
    {
        text: '경험을 처리할 때, 나는',
        options: [
            { label: 'A', text: '그 순간의 자극과 기회에 집중한다', scores: {'P': 3, 'Pe': 3} },
            { label: 'B', text: '과거 경험이나 예상 패턴과 통합한다', scores: {'P': 3, 'Pi': 3} }
        ]
    },
    {
        text: '변화에 대해, 나는',
        options: [
            { label: 'A', text: '변화 자체를 즐기고 활력을 얻는다', scores: {'P': 2, 'Pe': 2} },
            { label: 'B', text: '변화를 예측하고 준비하는 것을 선호한다', scores: {'P': 2, 'Pi': 2} }
        ]
    },
    {
        text: '리듬에 대해, 나는',
        options: [
            { label: 'A', text: '유동적이고 즉흥적인 리듬이 자연스럽다', scores: {'P': 2, 'Pe': 2} },
            { label: 'B', text: '일정하고 예측 가능한 리듬이 편안하다', scores: {'P': 2, 'Pi': 2} }
        ]
    },
    {
        text: '기회를 포착할 때, 나는',
        options: [
            { label: 'A', text: '순간적으로 파악하고 즉시 반응한다', scores: {'P': 2, 'Pe': 2} },
            { label: 'B', text: '축적된 통찰로 미리 예견하고 대비한다', scores: {'P': 2, 'Pi': 2} }
        ]
    },
    {
        text: '에너지 사용에서, 나는',
        options: [
            { label: 'A', text: '외부 자극에 반응하며 에너지가 고양된다', scores: {'P': 2, 'Pe': 2} },
            { label: 'B', text: '내적 통합 과정에서 에너지를 사용한다', scores: {'P': 2, 'Pi': 2} }
        ]
    },
    {
        text: '실수 후, 나는',
        options: [
            { label: 'A', text: '빠르게 회복하고 다음 시도로 넘어간다', scores: {'P': 1, 'Pe': 1} },
            { label: 'B', text: '패턴을 분석하고 예방책을 내재화한다', scores: {'P': 1, 'Pi': 1} }
        ]
    },
    {
        text: '안정성에 대해, 나는',
        options: [
            { label: 'A', text: '너무 안정적이면 지루함을 느낀다', scores: {'P': 1, 'Pe': 1} },
            { label: 'B', text: '안정성과 연속성에서 편안함을 느낀다', scores: {'P': 1, 'Pi': 1} }
        ]
    },
    {
        text: '계획 수정에서, 나는',
        options: [
            { label: 'A', text: '상황에 따라 자유롭게 바꾸는 것이 당연하다', scores: {'P': 1, 'Pe': 1} },
            { label: 'B', text: '기존 계획의 연속성을 유지하려 노력한다', scores: {'P': 1, 'Pi': 1} }
        ]
    },
    
    // Phase 4: N vs S - 10문항
    {
        text: '대화에서, 나는 주로',
        options: [
            { label: 'A', text: '추상적 개념과 가능성에 대해 이야기한다', scores: {'N': 3} },
            { label: 'B', text: '구체적 사실과 경험에 대해 이야기한다', scores: {'S': 3} }
        ]
    },
    {
        text: '문제를 볼 때, 나는',
        options: [
            { label: 'A', text: '숨겨진 패턴과 의미를 찾는다', scores: {'N': 3} },
            { label: 'B', text: '관찰 가능한 사실과 세부사항을 본다', scores: {'S': 3} }
        ]
    },
    {
        text: '정보 처리 시, 나는',
        options: [
            { label: 'A', text: '개념적 연결과 함축을 추출한다', scores: {'N': 3} },
            { label: 'B', text: '감각적 디테일과 실제 데이터를 중시한다', scores: {'S': 3} }
        ]
    },
    {
        text: '미래에 대해, 나는',
        options: [
            { label: 'A', text: '여러 잠재적 시나리오를 상상한다', scores: {'N': 2} },
            { label: 'B', text: '현재 조건에서 예측 가능한 것을 본다', scores: {'S': 2} }
        ]
    },
    {
        text: '묘사할 때, 나는',
        options: [
            { label: 'A', text: '전체적 인상과 분위기를 전달한다', scores: {'N': 2} },
            { label: 'B', text: '구체적 특징과 세부사항을 나열한다', scores: {'S': 2} }
        ]
    },
    {
        text: '학습 선호에서, 나는',
        options: [
            { label: 'A', text: '이론과 모델을 먼저 이해하려 한다', scores: {'N': 2} },
            { label: 'B', text: '실제 적용과 경험을 통해 배운다', scores: {'S': 2} }
        ]
    },
    {
        text: '지시를 받을 때, 나는',
        options: [
            { label: 'A', text: '왜 그런지 배경을 알고 싶어한다', scores: {'N': 2} },
            { label: 'B', text: '구체적으로 무엇을 해야 하는지를 알고 싶어한다', scores: {'S': 2} }
        ]
    },
    {
        text: '기억에서, 나는',
        options: [
            { label: 'A', text: '전체적 맥락과 의미를 기억한다', scores: {'N': 1} },
            { label: 'B', text: '구체적 장면과 감각을 기억한다', scores: {'S': 1} }
        ]
    },
    {
        text: '흥미를 느낄 때, 나는',
        options: [
            { label: 'A', text: '새로운 아이디어와 개념에 끌린다', scores: {'N': 1} },
            { label: 'B', text: '실제 경험과 적용에 끌린다', scores: {'S': 1} }
        ]
    },
    {
        text: '설명할 때, 나는',
        options: [
            { label: 'A', text: '비유와 은유를 자주 사용한다', scores: {'N': 1} },
            { label: 'B', text: '직접적이고 문자적으로 표현한다', scores: {'S': 1} }
        ]
    },
    
    // Phase 5: T vs F - 10문항
    {
        text: '결정을 내릴 때 중요한 것은',
        options: [
            { label: 'A', text: '논리적 일관성과 객관적 분석', scores: {'T': 3} },
            { label: 'B', text: '사람과 관계, 가치의 조화', scores: {'F': 3} }
        ]
    },
    {
        text: '갈등 상황에서, 나는',
        options: [
            { label: 'A', text: '문제의 본질과 해결책에 집중한다', scores: {'T': 3} },
            { label: 'B', text: '관계의 회복과 감정에 주목한다', scores: {'F': 3} }
        ]
    },
    {
        text: '누군가를 설득할 때, 나는',
        options: [
            { label: 'A', text: '논리와 근거를 제시한다', scores: {'T': 3} },
            { label: 'B', text: '공감과 이해를 이끌어낸다', scores: {'F': 3} }
        ]
    },
    {
        text: '비판할 때, 나는',
        options: [
            { label: 'A', text: '정확성과 개선점에 초점을 맞춘다', scores: {'T': 2} },
            { label: 'B', text: '상대의 기분과 관계를 고려한다', scores: {'F': 2} }
        ]
    },
    {
        text: '조언을 할 때, 나는',
        options: [
            { label: 'A', text: '분석과 해결 방안을 제시한다', scores: {'T': 2} },
            { label: 'B', text: '공감과 지지를 먼저 표현한다', scores: {'F': 2} }
        ]
    },
    {
        text: '중요하게 여기는 것은',
        options: [
            { label: 'A', text: '진실과 정확성', scores: {'T': 2} },
            { label: 'B', text: '조화와 배려', scores: {'F': 2} }
        ]
    },
    {
        text: '규칙에 대해, 나는',
        options: [
            { label: 'A', text: '논리적으로 타당한지를 따진다', scores: {'T': 2} },
            { label: 'B', text: '사람들에게 공정한지를 본다', scores: {'F': 2} }
        ]
    },
    {
        text: '프로젝트 평가 시, 나는',
        options: [
            { label: 'A', text: '효율성과 결과를 중시한다', scores: {'T': 1} },
            { label: 'B', text: '팀의 만족도를 중시한다', scores: {'F': 1} }
        ]
    },
    {
        text: '의견 불일치 시, 나는',
        options: [
            { label: 'A', text: '옳고 그름을 따진다', scores: {'T': 1} },
            { label: 'B', text: '서로의 입장을 이해하려 한다', scores: {'F': 1} }
        ]
    },
    {
        text: '리더십에서 중요한 것은',
        options: [
            { label: 'A', text: '명확한 방향과 효율성', scores: {'T': 1} },
            { label: 'B', text: '팀의 화합과 동기부여', scores: {'F': 1} }
        ]
    },
    
    // Phase 6: 8개 기능별 세부 문항 (포함 관계 반영)
    // Ne 문항 - P, Pe, N에도 점수
    {
        text: '아이디어를 다룰 때, 나는',
        options: [
            { label: 'A', text: '끊임없이 새로운 가능성을 생성하고 연결한다', scores: {'P': 3, 'Pe': 3, 'N': 3, 'Ne': 3} },
            { label: 'B', text: '하나의 주제를 깊이 파고든다', scores: {} }
        ]
    },
    {
        text: '대화 중, 나는',
        options: [
            { label: 'A', text: '한 주제에서 다른 주제로 자연스럽게 점프한다', scores: {'P': 3, 'Pe': 3, 'N': 3, 'Ne': 3} },
            { label: 'B', text: '주제를 일관되게 유지하려 한다', scores: {} }
        ]
    },
    {
        text: '브레인스토밍에서, 나는',
        options: [
            { label: 'A', text: '수많은 대안과 각도를 빠르게 제시한다', scores: {'P': 2, 'Pe': 2, 'N': 2, 'Ne': 2} },
            { label: 'B', text: '소수의 검증된 방안을 제안한다', scores: {} }
        ]
    },
    {
        text: '개념 연결에서, 나는',
        options: [
            { label: 'A', text: '서로 무관해 보이는 것들 사이의 연결을 본다', scores: {'P': 2, 'Pe': 2, 'N': 2, 'Ne': 2} },
            { label: 'B', text: '명확한 관계가 있는 것들을 연결한다', scores: {} }
        ]
    },
    
    // Ni 문항 - P, Pi, N에도 점수
    {
        text: '통찰이 나에게는',
        options: [
            { label: 'A', text: '갑자기 떠오르는 전체적 비전으로 다가온다', scores: {'P': 3, 'Pi': 3, 'N': 3, 'Ni': 3} },
            { label: 'B', text: '단계적 추론을 통해 도달하는 것이다', scores: {} }
        ]
    },
    {
        text: '미래를 생각할 때, 나는',
        options: [
            { label: 'A', text: '하나의 명확한 궤적이나 필연성을 본다', scores: {'P': 3, 'Pi': 3, 'N': 3, 'Ni': 3} },
            { label: 'B', text: '다양한 가능성들을 열어둔다', scores: {} }
        ]
    },
    {
        text: '패턴 인식에서, 나는',
        options: [
            { label: 'A', text: '숨겨진 원형이나 보편적 구조를 감지한다', scores: {'P': 2, 'Pi': 2, 'N': 2, 'Ni': 2} },
            { label: 'B', text: '반복되는 구체적 사례를 확인한다', scores: {} }
        ]
    },
    {
        text: '복잡한 시스템을 볼 때, 나는',
        options: [
            { label: 'A', text: '근본적 동인과 장기적 흐름을 직관한다', scores: {'P': 2, 'Pi': 2, 'N': 2, 'Ni': 2} },
            { label: 'B', text: '구성요소와 상호작용을 분석한다', scores: {} }
        ]
    },
    
    // Se 문항 - P, Pe, S에도 점수
    {
        text: '행동할 때, 나는',
        options: [
            { label: 'A', text: '즉각적으로 실행하고 결과를 만든다', scores: {'P': 3, 'Pe': 3, 'S': 3, 'Se': 3} },
            { label: 'B', text: '충분히 생각한 후 행동한다', scores: {} }
        ]
    },
    {
        text: '환경 인식에서, 나는',
        options: [
            { label: 'A', text: '실시간으로 변화하는 자극에 민감하다', scores: {'P': 3, 'Pe': 3, 'S': 3, 'Se': 3} },
            { label: 'B', text: '전체적 맥락 안에서 인식한다', scores: {} }
        ]
    },
    {
        text: '위기 상황에서, 나는',
        options: [
            { label: 'A', text: '순간적 판단으로 직접 개입한다', scores: {'P': 2, 'Pe': 2, 'S': 2, 'Se': 2} },
            { label: 'B', text: '신중하게 대응책을 고려한다', scores: {} }
        ]
    },
    {
        text: '감각 경험에서, 나는',
        options: [
            { label: 'A', text: '강렬한 자극과 현존감을 추구한다', scores: {'P': 2, 'Pe': 2, 'S': 2, 'Se': 2} },
            { label: 'B', text: '편안하고 익숙한 감각을 선호한다', scores: {} }
        ]
    },
    
    // Si 문항 - P, Pi, S에도 점수
    {
        text: '과거 경험은, 나에게',
        options: [
            { label: 'A', text: '현재를 이해하고 판단하는 주요 참조점이다', scores: {'P': 3, 'Pi': 3, 'S': 3, 'Si': 3} },
            { label: 'B', text: '새로운 상황에는 새로운 접근이 필요하다', scores: {} }
        ]
    },
    {
        text: '기억에서, 나는',
        options: [
            { label: 'A', text: '구체적 감각과 상황의 질감을 생생히 기억한다', scores: {'P': 3, 'Pi': 3, 'S': 3, 'Si': 3} },
            { label: 'B', text: '주요 사건과 의미를 기억한다', scores: {} }
        ]
    },
    {
        text: '편안함은, 나에게',
        options: [
            { label: 'A', text: '익숙한 루틴과 환경에서 나온다', scores: {'P': 2, 'Pi': 2, 'S': 2, 'Si': 2} },
            { label: 'B', text: '새로운 자극과 변화에서 나온다', scores: {} }
        ]
    },
    {
        text: '신체 감각에, 나는',
        options: [
            { label: 'A', text: '민감하고 그것이 판단에 영향을 미친다', scores: {'P': 2, 'Pi': 2, 'S': 2, 'Si': 2} },
            { label: 'B', text: '별로 신경 쓰지 않는다', scores: {} }
        ]
    },
    
    // Te 문항 - J, Je, T에도 점수
    {
        text: '시스템 구축 시, 나는',
        options: [
            { label: 'A', text: '효율성과 측정 가능한 결과에 집중한다', scores: {'J': 3, 'Je': 3, 'T': 3, 'Te': 3} },
            { label: 'B', text: '논리적 정합성과 원리에 집중한다', scores: {} }
        ]
    },
    {
        text: '프로젝트에서, 나는',
        options: [
            { label: 'A', text: '실행 가능한 단계와 자원 배치를 먼저 본다', scores: {'J': 3, 'Je': 3, 'T': 3, 'Te': 3} },
            { label: 'B', text: '개념적 틀과 이론적 기반을 먼저 본다', scores: {} }
        ]
    },
    {
        text: '평가 기준으로, 나는',
        options: [
            { label: 'A', text: '"작동하는가"를 핵심으로 삼는다', scores: {'J': 2, 'Je': 2, 'T': 2, 'Te': 2} },
            { label: 'B', text: '"타당한가"를 핵심으로 삼는다', scores: {} }
        ]
    },
    
    // Ti 문항 - J, Ji, T에도 점수
    {
        text: '분석할 때, 나는',
        options: [
            { label: 'A', text: '내적으로 일관된 논리 모델을 구축한다', scores: {'J': 3, 'Ji': 3, 'T': 3, 'Ti': 3} },
            { label: 'B', text: '실용적 해결책을 도출한다', scores: {} }
        ]
    },
    {
        text: '모순을 발견하면, 나는',
        options: [
            { label: 'A', text: '그것을 해결할 때까지 불편하다', scores: {'J': 3, 'Ji': 3, 'T': 3, 'Ti': 3} },
            { label: 'B', text: '실질적 문제가 없으면 넘어간다', scores: {} }
        ]
    },
    {
        text: '개념 정의에서, 나는',
        options: [
            { label: 'A', text: '정밀한 언어와 명확한 구분을 추구한다', scores: {'J': 2, 'Ji': 2, 'T': 2, 'Ti': 2} },
            { label: 'B', text: '맥락에 따른 유연한 이해를 선호한다', scores: {} }
        ]
    },
    
    // Fe 문항 - J, Je, F에도 점수
    {
        text: '집단 내에서, 나는',
        options: [
            { label: 'A', text: '분위기를 조율하고 조화를 만든다', scores: {'J': 3, 'Je': 3, 'F': 3, 'Fe': 3} },
            { label: 'B', text: '내 입장을 명확히 한다', scores: {} }
        ]
    },
    {
        text: '타인의 감정을, 나는',
        options: [
            { label: 'A', text: '즉각적으로 감지하고 반응한다', scores: {'J': 3, 'Je': 3, 'F': 3, 'Fe': 3} },
            { label: 'B', text: '표현되면 인지한다', scores: {} }
        ]
    },
    {
        text: '갈등 상황에서, 나는',
        options: [
            { label: 'A', text: '관계와 분위기를 회복하려 노력한다', scores: {'J': 2, 'Je': 2, 'F': 2, 'Fe': 2} },
            { label: 'B', text: '원칙과 진실을 우선한다', scores: {} }
        ]
    },
    
    // Fi 문항 - J, Ji, F에도 점수
    {
        text: '가치 판단에서, 나는',
        options: [
            { label: 'A', text: '내적으로 깊이 검토하고 확신을 갖는다', scores: {'J': 3, 'Ji': 3, 'F': 3, 'Fi': 3} },
            { label: 'B', text: '상황과 맥락을 고려한다', scores: {} }
        ]
    },
    {
        text: '진정성은, 나에게',
        options: [
            { label: 'A', text: '자기 자신과의 일치를 의미한다', scores: {'J': 3, 'Ji': 3, 'F': 3, 'Fi': 3} },
            { label: 'B', text: '타인과의 관계에서 드러나는 것이다', scores: {} }
        ]
    },
    {
        text: '감정 처리에서, 나는',
        options: [
            { label: 'A', text: '내면에서 깊이 경험하고 통합한다', scores: {'J': 2, 'Ji': 2, 'F': 2, 'Fi': 2} },
            { label: 'B', text: '표현하고 공유하며 처리한다', scores: {} }
        ]
    }
];

// 문항 무작위화
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// 평가 시작
function startAssessment() {
    document.getElementById('startScreen').style.display = 'none';
    document.getElementById('assessmentScreen').style.display = 'block';
    
    questions = shuffleArray(questionData);
    document.getElementById('totalQuestions').textContent = questions.length;
    
    renderQuestion();
}

// 문항 렌더링
function renderQuestion() {
    const container = document.getElementById('questionsContainer');
    container.innerHTML = '';
    
    const question = questions[currentQuestionIndex];
    
    const questionDiv = document.createElement('div');
    questionDiv.className = 'question-container active';
    questionDiv.innerHTML = `
        <div class="question">
            <div class="question-number">문항 ${currentQuestionIndex + 1}</div>
            <div class="question-text">${question.text}</div>
            <div class="options">
                ${question.options.map((opt, idx) => `
                    <div class="option ${responses[currentQuestionIndex] === idx ? 'selected' : ''}" 
                         onclick="selectOption(${idx})">
                        <div class="option-label">${opt.label}</div>
                        <div class="option-text">${opt.text}</div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    
    container.appendChild(questionDiv);
    
    // 진행률 업데이트
    const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
    document.getElementById('progressBar').style.width = progress + '%';
    document.getElementById('currentQuestion').textContent = currentQuestionIndex + 1;
    
    // 버튼 상태 업데이트
    document.getElementById('prevBtn').style.display = currentQuestionIndex > 0 ? 'block' : 'none';
    document.getElementById('nextBtn').disabled = responses[currentQuestionIndex] === undefined;
    document.getElementById('nextBtn').textContent = 
        currentQuestionIndex === questions.length - 1 ? '결과 보기' : '다음';
}

// 선택지 선택
function selectOption(optionIndex) {
    responses[currentQuestionIndex] = optionIndex;
    
    // UI 업데이트
    document.querySelectorAll('.option').forEach((opt, idx) => {
        if (idx === optionIndex) {
            opt.classList.add('selected');
        } else {
            opt.classList.remove('selected');
        }
    });
    
    // 다음 버튼 활성화
    document.getElementById('nextBtn').disabled = false;
}

// 다음 문항
function nextQuestion() {
    if (currentQuestionIndex < questions.length - 1) {
        currentQuestionIndex++;
        renderQuestion();
    } else {
        showResults();
    }
}

// 이전 문항
function previousQuestion() {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        renderQuestion();
    }
}

// 결과 계산 및 표시 (올바른 계층적 결정 구조)
function showResults() {
    document.getElementById('assessmentScreen').style.display = 'none';
    document.getElementById('resultsScreen').classList.add('show');
    
    const result = calculateResults();
    
    document.getElementById('resultType').textContent = result.cognitiveType;
    document.getElementById('resultLevel').textContent = `Development Level: ${result.developmentLevel}`;
    
    // 쿼드라 설명
    const quadraDescriptions = {
        'Alpha': 'Alpha 쿼드라는 수평적 조율과 개념적 교차 비교를 특징으로 합니다. Ne/Si 지각 축과 Fe/Ti 판단 축을 사용하여 빈번한 재보정과 분산된 참여를 선호합니다.',
        'Beta': 'Beta 쿼드라는 수직적 조율과 전략적 통합을 특징으로 합니다. Se/Ni 지각 축과 Fe/Ti 판단 축을 사용하여 방향성 중심의 조직화와 안정적 중앙집중화를 추구합니다.',
        'Gamma': 'Gamma 쿼드라는 계층적 실용주의를 특징으로 합니다. Se/Ni 지각 축과 Te/Fi 판단 축을 사용하여 인과관계를 강조하고 측정 가능한 결과와 개인적 방향성을 중시합니다.',
        'Delta': 'Delta 쿼드라는 분산된 경험주의를 특징으로 합니다. Ne/Si 지각 축과 Te/Fi 판단 축을 사용하여 반복적 수정과 모듈식 조직화, 기능적 일관성을 추구합니다.'
    };
    
    document.getElementById('quadraDescription').textContent = quadraDescriptions[result.quadra];
    
    // 인지 유형 설명
    document.getElementById('typeDescription').innerHTML = `
        <strong>기능 스택:</strong> ${result.functionStack.join(' > ')}<br><br>
        <strong>1차 기능:</strong> ${result.functionStack[0]} (${getFunctionName(result.functionStack[0])})<br>
        <strong>2차 기능:</strong> ${result.functionStack[1]} (${getFunctionName(result.functionStack[1])})<br>
        <strong>3차 기능:</strong> ${result.functionStack[2]} (${getFunctionName(result.functionStack[2])})<br>
        <strong>4차 기능:</strong> ${result.functionStack[3]} (${getFunctionName(result.functionStack[3])})<br><br>
        ${getTypeDescription(result.cognitiveType)}
    `;
    
    // Development Level 설명
    const levelDescriptions = {
        'I---': '초기 발달 단계입니다. 1차 기능이 발달하기 시작하는 단계로, 기본적인 사용이 가능하지만 아직 숙련되지 않았습니다.',
        'II--': '1차 기능이 강화되는 단계입니다. 1차 기능의 사용이 더욱 자연스러워지고 신뢰할 수 있게 됩니다.',
        'I-I-': '2차 기능이 발달하기 시작합니다. 1차 기능과 2차 기능 사이의 균형을 찾기 시작하는 단계입니다.',
        'I--I': '4차 기능을 인식하기 시작합니다. 더 넓은 기능 레퍼토리를 사용할 수 있게 됩니다.',
        'III-': '1차 기능에 숙련되었습니다. 1차 기능을 효과적이고 자신감 있게 사용할 수 있습니다.',
        'II-I': '1차 기능과 2차 기능의 통합이 이루어집니다. 두 기능이 조화롭게 작동하기 시작합니다.',
        'I-II': '2차 기능이 강화되고 3차 기능이 발달합니다. 더욱 세련된 기능 사용이 가능합니다.',
        'IIII': '전체 기능의 균형적 발달 단계입니다. 모든 기능을 상황에 맞게 적절히 사용할 수 있습니다.'
    };
    
    document.getElementById('levelDescription').textContent = levelDescriptions[result.developmentLevel];
    
    // 점수 표시
    const scoreGrid = document.getElementById('scoreGrid');
    scoreGrid.innerHTML = '';
    
    // 8가지 주요 기능만 표시
    const mainFunctions = ['Ne', 'Ni', 'Se', 'Si', 'Te', 'Ti', 'Fe', 'Fi'];
    mainFunctions.forEach(func => {
        const scoreItem = document.createElement('div');
        scoreItem.className = 'score-item';
        scoreItem.innerHTML = `
            <div class="label">${func} (${getFunctionName(func)})</div>
            <div class="value">${result.scores[func] || 0}</div>
        `;
        scoreGrid.appendChild(scoreItem);
    });
}

// 결과 계산 로직 (올바른 계층적 결정 구조)
function calculateResults() {
    // 16가지 유형의 기능 스택 정의
    const TYPE_STACKS = {
        'NiTe': ['Ni', 'Te', 'Fi', 'Se'],
        'TiNe': ['Ti', 'Ne', 'Si', 'Fe'],
        'TeNi': ['Te', 'Ni', 'Se', 'Fi'],
        'NeTi': ['Ne', 'Ti', 'Fe', 'Si'],
        'NiFe': ['Ni', 'Fe', 'Ti', 'Se'],
        'FiNe': ['Fi', 'Ne', 'Si', 'Te'],
        'FeNi': ['Fe', 'Ni', 'Se', 'Ti'],
        'NeFi': ['Ne', 'Fi', 'Te', 'Si'],
        'SiTe': ['Si', 'Te', 'Fi', 'Ne'],
        'SiFe': ['Si', 'Fe', 'Ti', 'Ne'],
        'TeSi': ['Te', 'Si', 'Ne', 'Fi'],
        'FeSi': ['Fe', 'Si', 'Ne', 'Ti'],
        'TiSe': ['Ti', 'Se', 'Ni', 'Fe'],
        'FiSe': ['Fi', 'Se', 'Ni', 'Te'],
        'SeTi': ['Se', 'Ti', 'Fe', 'Ni'],
        'SeFi': ['Se', 'Fi', 'Te', 'Ni']
    };
    
    const scores = {
        'J': 0, 'P': 0,
        'Je': 0, 'Ji': 0,
        'Pe': 0, 'Pi': 0,
        'N': 0, 'S': 0,
        'T': 0, 'F': 0,
        'Ne': 0, 'Ni': 0, 'Se': 0, 'Si': 0,
        'Te': 0, 'Ti': 0, 'Fe': 0, 'Fi': 0
    };
    
    // 응답 집계 - 포함 관계 반영
    Object.entries(responses).forEach(([qIdx, optIdx]) => {
        const question = questions[parseInt(qIdx)];
        const option = question.options[optIdx];
        const scoreDict = option.scores;
        
        Object.entries(scoreDict).forEach(([key, value]) => {
            if (scores.hasOwnProperty(key)) {
                scores[key] += value;
            }
        });
    });
    
    // === Step 1: J vs P ===
    const primaryIsJ = scores['J'] > scores['P'];
    
    // === Step 2: Je/Ji 또는 Pe/Pi ===
    let primaryCategory;
    if (primaryIsJ) {
        primaryCategory = scores['Je'] > scores['Ji'] ? 'Je' : 'Ji';
    } else {
        primaryCategory = scores['Pe'] > scores['Pi'] ? 'Pe' : 'Pi';
    }
    
    // === Step 3: 1차 기능 ===
    let primaryFunc;
    if (primaryCategory === 'Je') {
        primaryFunc = scores['Te'] > scores['Fe'] ? 'Te' : 'Fe';
    } else if (primaryCategory === 'Ji') {
        primaryFunc = scores['Ti'] > scores['Fi'] ? 'Ti' : 'Fi';
    } else if (primaryCategory === 'Pe') {
        primaryFunc = scores['Se'] > scores['Ne'] ? 'Se' : 'Ne';
    } else { // Pi
        primaryFunc = scores['Si'] > scores['Ni'] ? 'Si' : 'Ni';
    }
    
    // === Step 4: 2차 기능 ===
    let secondaryFunc;
    if (['Te', 'Fe'].includes(primaryFunc)) {
        // Je 시작 -> Pi (Ni 또는 Si)
        secondaryFunc = scores['N'] > scores['S'] ? 'Ni' : 'Si';
    } else if (['Ti', 'Fi'].includes(primaryFunc)) {
        // Ji 시작 -> Pe (Ne 또는 Se)
        secondaryFunc = scores['N'] > scores['S'] ? 'Ne' : 'Se';
    } else if (['Ne', 'Se'].includes(primaryFunc)) {
        // Pe 시작 -> Ji (Ti 또는 Fi)
        secondaryFunc = scores['T'] > scores['F'] ? 'Ti' : 'Fi';
    } else {
        // Pi 시작 (Ni, Si) -> Je (Te 또는 Fe)
        secondaryFunc = scores['T'] > scores['F'] ? 'Te' : 'Fe';
    }
    
    // === Step 5: 전체 스택 가져오기 ===
    const cognitiveType = `${primaryFunc}${secondaryFunc}`;
    const functionStack = TYPE_STACKS[cognitiveType];
    
    // === Step 6: Quadra 결정 ===
    const hasNeSi = functionStack.includes('Ne') || functionStack.includes('Si');
    const hasFeTi = functionStack.includes('Fe') || functionStack.includes('Ti');
    
    let quadra;
    if (hasNeSi && hasFeTi) {
        quadra = 'Alpha';
    } else if (!hasNeSi && hasFeTi) {
        quadra = 'Beta';
    } else if (!hasNeSi && !hasFeTi) {
        quadra = 'Gamma';
    } else {
        quadra = 'Delta';
    }
    
    // === Step 7: Development Level 계산 ===
    const maxScores = { primary: 30, secondary: 25, tertiary: 20, inferior: 15 };
    const scoreValues = functionStack.map(f => scores[f] || 0);
    const ratios = [
        scoreValues[0] / maxScores.primary,
        scoreValues[1] / maxScores.secondary,
        scoreValues[2] / maxScores.tertiary,
        scoreValues[3] / maxScores.inferior
    ];
    
    let developmentLevel;
    if (ratios[0] > 0.7 && ratios[1] > 0.6 && ratios[2] > 0.5 && ratios[3] > 0.4) {
        developmentLevel = 'IIII';
    } else if (ratios[0] > 0.7 && ratios[1] > 0.6 && ratios[2] < 0.5) {
        developmentLevel = 'I-II';
    } else if (ratios[0] > 0.6 && ratios[1] > 0.5 && ratios[2] > 0.4) {
        developmentLevel = 'II-I';
    } else if (ratios[0] > 0.6 && ratios[1] < 0.5) {
        developmentLevel = 'III-';
    } else if (ratios[0] > 0.4 && ratios[3] > 0.35) {
        developmentLevel = 'I--I';
    } else if (ratios[0] > 0.4 && ratios[1] > 0.35) {
        developmentLevel = 'I-I-';
    } else if (ratios[0] > 0.4) {
        developmentLevel = 'II--';
    } else {
        developmentLevel = 'I---';
    }
    
    return {
        quadra,
        cognitiveType,
        developmentLevel,
        functionStack,
        scores
    };
}

// 기능 이름 가져오기
function getFunctionName(func) {
    const names = {
        'Ne': 'Extraverted Intuition',
        'Ni': 'Introverted Intuition',
        'Se': 'Extraverted Sensation',
        'Si': 'Introverted Sensation',
        'Te': 'Extraverted Thinking',
        'Ti': 'Introverted Thinking',
        'Fe': 'Extraverted Feeling',
        'Fi': 'Introverted Feeling'
    };
    return names[func] || func;
}

// 유형 설명
function getTypeDescription(type) {
    const descriptions = {
        'TeNi': '체계적 실행과 장기적 통찰을 결합합니다. 효율성과 전략적 비전을 동시에 추구합니다.',
        'TeSi': '체계적 실행과 축적된 경험을 결합합니다. 안정성과 효율성을 중시합니다.',
        'TiNe': '논리적 체계와 개념적 탐색을 결합합니다. 정밀한 사고와 창의적 연결을 조화시킵니다.',
        'TiSe': '논리적 체계와 즉각적 행동을 결합합니다. 정확성과 실행력을 추구합니다.',
        'FeNi': '대인 조율과 장기적 통찰을 결합합니다. 조화와 전략적 방향성을 추구합니다.',
        'FeSi': '대인 조율과 축적된 경험을 결합합니다. 조화와 연속성을 중시합니다.',
        'FiNe': '내적 가치와 개념적 탐색을 결합합니다. 진정성과 창의적 표현을 추구합니다.',
        'FiSe': '내적 가치와 즉각적 행동을 결합합니다. 진정성과 실행력을 조화시킵니다.',
        'NeTi': '개념적 탐색과 논리적 분석을 결합합니다. 새로운 아이디어를 생성하고 내적 일관성을 추구합니다.',
        'NeFi': '개념적 탐색과 내적 가치를 결합합니다. 가능성을 추구하며 진정성을 중시합니다.',
        'NiTe': '장기적 통찰과 체계적 실행을 결합합니다. 전략적 비전과 효율성을 추구합니다.',
        'NiFe': '장기적 통찰과 대인 조율을 결합합니다. 전략적 비전과 조화로운 관계를 추구합니다.',
        'SeTi': '즉각적 행동과 논리적 분석을 결합합니다. 실시간 실행과 정밀한 판단을 추구합니다.',
        'SeFi': '즉각적 행동과 내적 가치를 결합합니다. 현존감과 진정성을 동시에 추구합니다.',
        'SiTe': '축적된 경험과 체계적 실행을 결합합니다. 안정성과 효율성을 추구합니다.',
        'SiFe': '축적된 경험과 대인 조율을 결합합니다. 안정성과 조화로운 관계를 추구합니다.'
    };
    return descriptions[type] || '독특한 인지 패턴을 보입니다.';
}
