# 빠른 배포 가이드

## 1단계: npm 로그인

```bash
npm login
```

사용자명, 비밀번호, 이메일 입력

## 2단계: 배포 실행

### 첫 배포

```bash
cd packages/ara-chat
npm run publish:public
```

### 버전 업데이트 후 배포

```bash
# 패치 버전 (0.1.0 -> 0.1.1)
npm run publish:patch

# 마이너 버전 (0.1.0 -> 0.2.0)
npm run publish:minor

# 메이저 버전 (0.1.0 -> 1.0.0)
npm run publish:major
```

## 3단계: 확인

```bash
# 패키지 확인
npm view nexus-agent-chat

# 설치 테스트
npm install nexus-agent-chat@latest
```

## 중요 사항

✅ **일반 패키지** (`nexus-agent-chat`)는 기본적으로 public입니다.
`--access public` 플래그가 필요 없습니다.

## 배포 전 체크리스트

- [ ] `package.json`의 버전 확인
- [ ] `npm run build` 성공 확인
- [ ] `dist/` 폴더에 파일 확인
- [ ] README.md 완성 확인
- [ ] `npm login` 완료
- [ ] 배포 실행

## 문제 해결

### 권한 오류
```bash
# 스코프 패키지는 --access public 필요
npm publish --access public
```

### 이미 존재하는 버전
```bash
# 버전 업데이트 후 재배포
npm version patch
npm publish --access public
```

