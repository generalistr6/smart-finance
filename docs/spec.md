# 📄 Asset Management Dashboard "Changmany-Pro" Spec

## 1. 개요 (Overview)
- **목표**: 실시간 시세 연동, 양도세 계산, 리밸런싱 가이드를 제공하는 개인 맞춤형 자산 관리 대시보드.
- **핵심 가치**: 5월 세금 납부(6,000만 원) 등 대규모 지출 대비 의사결정 지원.
- **기술 스택**: React, Ant Design Pro, TypeScript, Ant Design Charts.

## 2. 데이터 스키마 (Master DB)
모든 데이터의 원천이 되는 단일 객체 구조입니다.

| 필드명 | 타입 | 설명 |
| :--- | :--- | :--- |
| `id` | string | UUID |
| `ticker` | string | API 연동용 티커 (e.g., NASDAQ:IREN, KRX:000810) |
| `name` | string | 종목명 |
| `quantity` | number | 보유 수량 |
| `avgPrice` | number | 매수 평단가 (양도세 계산 필수) |
| `targetPrice` | number | 1차 매도 목표가 (성장주 추적용) |
| `category` | 'Stable' | 'Aggressive' | 자산 성격 (안정형/공격형) |
| `market` | 'US' | 'KR' | 'ETC' | 시장 구분 |
| `dividendYield`| number | 연간 예상 배당률 (%) |

## 3. 핵심 뷰(View) 상세 기획

### View 1: 리밸런싱 & 세금 시뮬레이션 (Rebalancing & Tax)
- **리밸런싱 비서**: 
  - 사용자가 설정한 목표 비중(예: 안정 40 : 공격 60)과 현재 비중 비교.
  - 괴리율(Drift) ±5% 발생 시 "공격형 자산 매도 후 안정형 보강" 등의 액션 아이템 제안.
- **세금 마련 시뮬레이터**:
  - 목표 금액(예: 6,000만 원) 입력 시 매도 우선순위(현금 > 금 > 배당주 > 수익 성장주)에 따른 매도 수량 자동 계산.

### View 2: 양도소득세 예측 (Tax Impact Estimator)
- **미국 주식 22% 양도세**: 실시간 수익금(현재가-평단가) 기반 예상 세금 산출.
- **손익통산 시뮬레이션**: 손실 중인 종목을 매도 목록에 가상으로 추가하여 절세 효과(Loss Harvesting) 실시간 계산.

### View 3: 시장 & 환율 리스크 (Market & FX)
- **노출도 분석**: 원화 자산 vs 달러 자산 비중 시각화.
- **환율 민감도**: 가상 환율 시나리오 입력 시 전체 원화 자산 총액 변화 시뮬레이션.

### View 4: 성장주 & 목표가 추적 (Growth Tracker)
- **Ten-Bagger 로드맵**: 현재가 대비 목표가까지의 남은 상승 폭(%)을 게이지로 표시.
- **도달 알림**: 목표가 90% 근접 시 UI 강조(Badge/Warning).

### View 5: 예상 배당 현금흐름 (Dividend Flow)
- **현금 흐름**: 보유 종목별 배당률 기반 연간 예상 배당금(세후) 합산.
- **타임라인**: 월별/분기별 예상 배당 유입 일정 시각화.

## 4. UI/UX 요구사항
- **Layout**: Ant Design Pro 기반의 사이드바 레이아웃.
- **Global Bar**: 어느 화면에서든 '보유 현금'을 즉시 수정할 수 있는 상단 입력창 배치.
- **Responsive**: 모바일(Fold7)과 데스크톱 환경 모두 대응하는 그리드 시스템.

## 5. 실시간 데이터 연동 (API Strategy)
- **Polling**: `react-query`를 활용해 1~5분 주기로 시세 자동 업데이트.
- **Source**: Yahoo Finance(미국), 공공데이터포털(한국), 업비트(코인) 등 무료 API 연동.