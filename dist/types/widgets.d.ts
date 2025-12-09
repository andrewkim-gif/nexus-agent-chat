/**
 * Widget System Types
 */
import type { ReactNode } from 'react';
/**
 * 위젯 렌더러 함수
 *
 * @param toolOutput - 서버에서 반환한 툴 실행 결과
 * @param toolInput - 툴 실행 시 전달된 입력 (선택적)
 * @returns React 컴포넌트
 */
export type WidgetRenderer = (toolOutput: any, toolInput?: any) => ReactNode;
/**
 * 위젯 레지스트리
 * toolName을 키로 하여 위젯 렌더러를 등록합니다.
 */
export interface WidgetRegistry {
    [toolName: string]: WidgetRenderer;
}
/**
 * 위젯 등록 옵션
 */
export interface WidgetRegistrationOptions {
    /**
     * 툴 이름 (서버에서 사용하는 toolName과 일치해야 함)
     */
    toolName: string;
    /**
     * 위젯 렌더러 함수
     */
    renderer: WidgetRenderer;
    /**
     * 위젯 메타데이터 (선택적)
     */
    metadata?: {
        name?: string;
        description?: string;
        icon?: ReactNode;
    };
}
//# sourceMappingURL=widgets.d.ts.map