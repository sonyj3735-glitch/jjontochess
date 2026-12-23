/* 쫀토체스 개발자 모드 배포용 데이터 (이 파일을 js/dev-overrides.js 에 덮어씌우세요) */
window.TFT_DEV_OVERRIDES = {
  "pwHash": "18cmagmih9w",
  "champInfo": {},
  "traitDesc": {},
  "items": {},
  "comps": [
    {
      "id": "s1-qiyana-reroll",
      "name": "키아나 리롤",
      "tier": "S",
      "style": "리롤",
      "targetLevel": 8,
      "difficulty": "보통",
      "levelTiming": "3-2 6렙 (키아나·탱 2성) → 7렙 키아나·그라가스 3성 → 8렙 이블린·에코 3성",
      "tags": [
        "무법자 전용 증강",
        "세나·에코 트루 대미지",
        "연승 스노우볼"
      ],
      "buildUpTip": "• 각 보는 법: 2-1 전에 키아나가 뜨거나 무법자 전용 증강이 떴을 때만 선택.\n• 초반 운영: 레벨업으로 템포를 따라가며 세나·에코로 트루 대미지 활성화.\n• 3스테이지: 연승이 생명(스노우볼 덱). 3-2에 6렙 치고 10골까지 내려가더라도 키아나 2성 + 메인 탱커 2성 필수.\n• 4스테이지~: 4-1~4-3 1코 3성 → 7렙 키아나·그라가스 3성 → 이블린·에코 3성까지 완성.",
      "carries": [
        {
          "name": "그라가스",
          "cost": 2,
          "role": "메인 캐리",
          "items": [
            "가고일 돌갑옷",
            "정령의 형상",
            "수호자의 맹세"
          ]
        },
        {
          "name": "키아나",
          "cost": 2,
          "role": "서브 캐리",
          "items": [
            "밤의 끝자락",
            "정의의 손길",
            "무한의 대검"
          ]
        },
        {
          "name": "이블린",
          "cost": 3,
          "role": "탱커/유틸",
          "items": [
            "마법공학 총검",
            "보석 건틀릿",
            "내셔의 이빨"
          ]
        }
      ],
      "units": [
        {
          "name": "그라가스",
          "row": 0,
          "col": 2,
          "stars": 3,
          "items": [
            "가고일 돌갑옷",
            "정령의 형상",
            "수호자의 맹세"
          ]
        },
        {
          "name": "키아나",
          "row": 2,
          "col": 0,
          "stars": 3,
          "items": [
            "밤의 끝자락",
            "정의의 손길",
            "무한의 대검"
          ]
        },
        {
          "name": "크산테",
          "row": 2,
          "col": 2,
          "stars": 2,
          "items": []
        },
        {
          "name": "케넨",
          "row": 2,
          "col": 3,
          "stars": 2,
          "items": []
        },
        {
          "name": "에코",
          "row": 2,
          "col": 4,
          "stars": 2,
          "items": []
        },
        {
          "name": "이블린",
          "row": 3,
          "col": 0,
          "stars": 3,
          "items": [
            "마법공학 총검",
            "보석 건틀릿",
            "내셔의 이빨"
          ]
        },
        {
          "name": "그레이브즈",
          "row": 3,
          "col": 1,
          "stars": 2,
          "items": []
        },
        {
          "name": "오로라",
          "row": 3,
          "col": 6,
          "stars": 2,
          "items": []
        }
      ],
      "customLevelBoards": {
        "8": [
          {
            "name": "그라가스",
            "cost": 2,
            "row": 0,
            "col": 2,
            "stars": 3,
            "items": [
              "가고일 돌갑옷",
              "정령의 형상",
              "수호자의 맹세"
            ],
            "isCarry": true
          },
          {
            "name": "키아나",
            "cost": 2,
            "row": 2,
            "col": 0,
            "stars": 3,
            "items": [
              "밤의 끝자락",
              "정의의 손길",
              "무한의 대검"
            ],
            "isCarry": true
          },
          {
            "name": "크산테",
            "cost": 3,
            "row": 2,
            "col": 2,
            "stars": 2,
            "items": [],
            "isCarry": false
          },
          {
            "name": "케넨",
            "cost": 1,
            "row": 2,
            "col": 3,
            "stars": 2,
            "items": [],
            "isCarry": false
          },
          {
            "name": "에코",
            "cost": 3,
            "row": 2,
            "col": 4,
            "stars": 2,
            "items": [],
            "isCarry": false
          },
          {
            "name": "이블린",
            "cost": 3,
            "row": 3,
            "col": 0,
            "stars": 3,
            "items": [
              "마법공학 총검",
              "보석 건틀릿",
              "내셔의 이빨"
            ],
            "isCarry": true
          },
          {
            "name": "그레이브즈",
            "cost": 4,
            "row": 3,
            "col": 1,
            "stars": 2,
            "items": [],
            "isCarry": false
          },
          {
            "name": "오로라",
            "cost": 4,
            "row": 3,
            "col": 6,
            "stars": 2,
            "items": [],
            "isCarry": false
          }
        ]
      }
    },
    {
      "id": "s2-draven-reroll",
      "name": "드레이븐 리롤",
      "tier": "S",
      "style": "리롤",
      "targetLevel": 8,
      "difficulty": "보통",
      "levelTiming": "피 관리 후 7~8렙 드레이븐·카이사 3성 + 트페 추가",
      "tags": [
        "검 템 (B.F. 대검)",
        "도박꾼의 칼날·거대한 히드라 유물",
        "안정형"
      ],
      "buildUpTip": "• 각 보는 법: 카이사·드레이븐에 어울리는 유물(도칼·거드라), 검 템이 빨리 빠지고 드레이븐이 빨리 뜰 때.\n• 주의: 반등 덱이 아니므로 \"풀 반등 해야지\"는 금물! 무조건 피 관리가 된 상태에서만 선택.\n• 강점: 3성 완성 시 고점이 매우 높고 브루저 상대로 브라움이 강함. 7렙 트페 파괴력이 핵심.",
      "carries": [
        {
          "name": "드레이븐",
          "role": "메인 캐리",
          "items": [
            "타격대의 철퇴",
            "쇼진의 창",
            "무한의 대검"
          ],
          "alt": "거대한 히드라, 죽음의 검",
          "cost": 3
        },
        {
          "name": "카이사",
          "role": "서브 캐리",
          "items": [
            "구인수의 격노검",
            "크라켄의 분노",
            "최후의 속삭임"
          ],
          "alt": "도박꾼의 칼날, 거인 학살자",
          "cost": 3
        },
        {
          "name": "브라움",
          "role": "메인 탱커",
          "items": [
            "가고일 돌갑옷",
            "정령의 형상",
            "수호자의 맹세"
          ],
          "alt": "워모그의 갑옷, 크라운가드",
          "cost": 3
        }
      ],
      "units": [
        {
          "name": "일라오이",
          "row": 0,
          "col": 1,
          "stars": 2
        },
        {
          "name": "스웨인",
          "row": 0,
          "col": 2,
          "stars": 2
        },
        {
          "name": "올라프",
          "row": 0,
          "col": 3,
          "stars": 2
        },
        {
          "name": "브라움",
          "row": 0,
          "col": 4,
          "stars": 2,
          "items": [
            "가고일 돌갑옷",
            "정령의 형상",
            "수호자의 맹세"
          ]
        },
        {
          "name": "베인",
          "row": 3,
          "col": 0,
          "stars": 2
        },
        {
          "name": "카이사",
          "row": 3,
          "col": 4,
          "stars": 3,
          "items": [
            "구인수의 격노검",
            "크라켄의 분노",
            "최후의 속삭임"
          ]
        },
        {
          "name": "드레이븐",
          "row": 3,
          "col": 5,
          "stars": 3,
          "items": [
            "타격대의 철퇴",
            "쇼진의 창",
            "무한의 대검"
          ]
        },
        {
          "name": "트위스티드 페이트",
          "row": 3,
          "col": 6,
          "stars": 2
        }
      ],
      "customLevelBoards": null
    },
    {
      "id": "s3-vayne-graves",
      "name": "베인 그브",
      "tier": "S",
      "style": "Fast 9",
      "targetLevel": 9,
      "difficulty": "보통",
      "levelTiming": "연패/구인수 빌드업 → 8렙 4코 안정화 → 9렙 트페·파이크 2성·라칸",
      "tags": [
        "연패 반등 가능",
        "AD·구인수 템",
        "파이크 해금"
      ],
      "buildUpTip": "• 드레이븐 리롤과 차이: 연패해도 반등 선택지가 열려 있는 고밸류 반등 덱.\n• 각 보는 법: 연패 + AD·구인수 템이 잡혔을 때, 아이템 증강으로 반등.\n• 핵심: 4코스트를 4명 쓰므로 밸류가 탄탄. 파이크 해금 시 맞는 턴까지 계산하고 9렙 트페·파이크 2성(상황 시 라칸)까지 노리기.",
      "carries": [
        {
          "name": "베인",
          "role": "메인 캐리",
          "items": [
            "구인수의 격노검",
            "크라켄의 분노",
            "최후의 속삭임"
          ],
          "alt": "거인 학살자, 무한의 대검",
          "cost": 4
        },
        {
          "name": "그레이브즈",
          "role": "서브 캐리",
          "items": [
            "정의의 손길",
            "타격대의 철퇴",
            "스테락의 도전"
          ],
          "alt": "피바라기, 수은",
          "cost": 4
        },
        {
          "name": "자크",
          "role": "메인 탱커",
          "items": [
            "가고일 돌갑옷",
            "수호자의 맹세",
            "정령의 형상"
          ],
          "alt": "워모그의 갑옷, 굳건한 심장",
          "cost": 4
        }
      ],
      "units": [
        {
          "name": "요릭",
          "row": 0,
          "col": 4,
          "stars": 2
        },
        {
          "name": "자크",
          "row": 0,
          "col": 5,
          "stars": 2,
          "items": [
            "가고일 돌갑옷",
            "수호자의 맹세",
            "정령의 형상"
          ]
        },
        {
          "name": "올라프",
          "row": 1,
          "col": 3,
          "stars": 2
        },
        {
          "name": "그레이브즈",
          "row": 1,
          "col": 5,
          "stars": 2,
          "items": [
            "정의의 손길",
            "타격대의 철퇴",
            "스테락의 도전"
          ]
        },
        {
          "name": "파이크",
          "row": 2,
          "col": 4,
          "stars": 2
        },
        {
          "name": "베인",
          "row": 2,
          "col": 5,
          "stars": 2,
          "items": [
            "구인수의 격노검",
            "크라켄의 분노",
            "최후의 속삭임"
          ]
        },
        {
          "name": "나르",
          "row": 3,
          "col": 0,
          "stars": 2
        },
        {
          "name": "타릭",
          "row": 3,
          "col": 2,
          "stars": 2
        },
        {
          "name": "트위스티드 페이트",
          "row": 3,
          "col": 5,
          "stars": 2
        }
      ],
      "customLevelBoards": null
    },
    {
      "id": "s4-seraphine-jax",
      "name": "세라핀 잭스",
      "tier": "S",
      "style": "리롤",
      "targetLevel": 6,
      "difficulty": "쉬움",
      "levelTiming": "5렙 50킵 리롤(1코·잭스 2성) → 3-5쯤 6렙 리롤(잭스·나서스·세라핀 3성)",
      "tags": [
        "5~6렙 리롤 혼합",
        "3-5 6렙 추천",
        "경호대 상징"
      ],
      "buildUpTip": "• 추천 운영: 5렙에서 50골 킵하며 1코 많이 찾고 잭스 2성까지 찍은 뒤 3-5쯤 6렙 업.\n• 상황별 분기: 풀 연패면 3-2에 6렙 쳐서 2코 2성작 + 크산테 2성 / 퐁당퐁당에 페어가 많으면 5렙 리롤 유지.\n• 6렙 추가 기물: 경호대 하나 또는 바드 추가. 세라핀은 필드 기반이므로 AD 기물은 넣지 않음.",
      "carries": [
        {
          "name": "잭스",
          "role": "메인 캐리",
          "items": [
            "거인의 결의",
            "쇼진의 창",
            "피바라기"
          ],
          "alt": "스테락의 도전, 수은",
          "cost": 2
        },
        {
          "name": "세라핀",
          "role": "서브 캐리",
          "items": [
            "공허의 지팡이",
            "모렐로노미콘",
            "쇼진의 창"
          ],
          "alt": "대천사의 지팡이, 보석 건틀릿",
          "cost": 2
        },
        {
          "name": "나서스",
          "role": "메인 탱커",
          "items": [
            "워모그의 갑옷",
            "정령의 형상",
            "용의 발톱"
          ],
          "alt": "태양불꽃 망토, 가고일 돌갑옷",
          "cost": 2
        }
      ],
      "units": [
        {
          "name": "나서스",
          "row": 0,
          "col": 1,
          "stars": 3,
          "items": [
            "워모그의 갑옷",
            "정령의 형상",
            "용의 발톱"
          ]
        },
        {
          "name": "크산테",
          "row": 0,
          "col": 3,
          "stars": 2
        },
        {
          "name": "릴리아",
          "row": 0,
          "col": 5,
          "stars": 2
        },
        {
          "name": "케넨",
          "row": 0,
          "col": 6,
          "stars": 2
        },
        {
          "name": "잭스",
          "row": 1,
          "col": 0,
          "stars": 3,
          "items": [
            "거인의 결의",
            "쇼진의 창",
            "피바라기"
          ]
        },
        {
          "name": "세라핀",
          "row": 3,
          "col": 0,
          "stars": 3,
          "items": [
            "공허의 지팡이",
            "모렐로노미콘",
            "쇼진의 창"
          ]
        }
      ],
      "customLevelBoards": null
    },
    {
      "id": "a1-jazz-kayle",
      "name": "재즈 케일",
      "tier": "A",
      "style": "Fast 9",
      "targetLevel": 9,
      "difficulty": "높음",
      "levelTiming": "구인수 연승 빌드업 → 자연스러운 9렙(스미치 필수)",
      "tags": [
        "연승 전용 (연패 금지)",
        "구인수 애매할 때",
        "9렙 스미치 필수"
      ],
      "buildUpTip": "• 각 보는 법: 구인수 빌드업을 했는데 드레이븐 리롤이나 베인 그브로 가기 애매할 때만 선택.\n• 단점: 케일 2성 의존도가 매우 높고(무조건 요릭 탱커 + 케일 딜러), 9렙 스미치까지 못 가면 약함.\n• 결론: 연패 케일은 절대 없다! 상황이 매우 좋고 9렙을 자연스럽게 갈 수 있는 연승 판에서만 플레이.",
      "carries": [
        {
          "name": "케일",
          "role": "메인 캐리",
          "items": [
            "보석 건틀릿",
            "구인수의 격노검",
            "마법공학 총검"
          ],
          "alt": "라바돈의 죽음모자, 내셔의 이빨",
          "cost": 4
        },
        {
          "name": "요릭",
          "role": "메인 탱커",
          "items": [
            "가고일 돌갑옷",
            "정령의 형상",
            "굳건한 심장"
          ],
          "alt": "워모그의 갑옷, 수호자의 맹세",
          "cost": 4
        },
        {
          "name": "멜",
          "role": "서브/유틸",
          "items": [
            "공허의 지팡이",
            "적응형 투구",
            "모렐로노미콘"
          ],
          "alt": "쇼진의 창",
          "cost": 4
        }
      ],
      "units": [
        {
          "name": "요릭",
          "row": 0,
          "col": 3,
          "stars": 2,
          "items": [
            "가고일 돌갑옷",
            "정령의 형상",
            "굳건한 심장"
          ]
        },
        {
          "name": "로크",
          "row": 1,
          "col": 2,
          "stars": 2,
          "items": [
            "도적의 장갑"
          ]
        },
        {
          "name": "스웨인",
          "row": 1,
          "col": 3,
          "stars": 2
        },
        {
          "name": "스미치",
          "row": 2,
          "col": 5,
          "stars": 2
        },
        {
          "name": "갈리오",
          "row": 2,
          "col": 6,
          "stars": 2
        },
        {
          "name": "케일",
          "row": 3,
          "col": 0,
          "stars": 2,
          "items": [
            "보석 건틀릿",
            "구인수의 격노검",
            "마법공학 총검"
          ]
        },
        {
          "name": "멜",
          "row": 3,
          "col": 1,
          "stars": 2,
          "items": [
            "공허의 지팡이",
            "적응형 투구",
            "모렐로노미콘"
          ]
        },
        {
          "name": "바드",
          "row": 3,
          "col": 2,
          "stars": 2
        },
        {
          "name": "올라프",
          "row": 3,
          "col": 6,
          "stars": 2
        }
      ],
      "customLevelBoards": null
    },
    {
      "id": "a2-classical-jhin",
      "name": "클래식 진",
      "tier": "A",
      "style": "Fast 9",
      "targetLevel": 9,
      "difficulty": "높음",
      "levelTiming": "클래식 2성(카타·레나타·나서스) 피관리 → 9렙 재즈 클래식 진",
      "tags": [
        "마나템 + 탱템 빌드업",
        "레나타·나서스 2성",
        "9렙 필수"
      ],
      "buildUpTip": "• 각 보는 법: AD·사미라 빌드업만 보고 가면 안 됨! 카타리나 2성 AP템 + 레나타 2성·나서스 2성이 빨리 붙을 때.\n• 주의: 피 관리 없이 1성 빌드업으로 억지 진행하면 8등 직행. 초반 마나템 + 탱템 빌드업일 때 추천.",
      "carries": [
        {
          "name": "쓰레쉬",
          "cost": 4,
          "role": "메인 캐리",
          "items": [
            "가고일 돌갑옷",
            "정령의 형상",
            "적응형 투구"
          ]
        },
        {
          "name": "진",
          "cost": 4,
          "role": "서브 캐리",
          "items": [
            "무한의 대검",
            "최후의 속삭임",
            "죽음의 검"
          ]
        },
        {
          "name": "블라디미르",
          "cost": 5,
          "role": "탱커/유틸",
          "items": [
            "푸른 파수꾼",
            "적응형 투구",
            "모렐로노미콘"
          ]
        }
      ],
      "units": [
        {
          "name": "쓰레쉬",
          "row": 0,
          "col": 4,
          "stars": 2,
          "items": [
            "가고일 돌갑옷",
            "정령의 형상",
            "적응형 투구"
          ]
        },
        {
          "name": "크산테",
          "row": 2,
          "col": 1,
          "stars": 2,
          "items": []
        },
        {
          "name": "나서스",
          "row": 2,
          "col": 2,
          "stars": 2,
          "items": []
        },
        {
          "name": "갈리오",
          "row": 2,
          "col": 4,
          "stars": 2,
          "items": []
        },
        {
          "name": "스미치",
          "row": 2,
          "col": 5,
          "stars": 2,
          "items": []
        },
        {
          "name": "멜",
          "row": 3,
          "col": 0,
          "stars": 2,
          "items": []
        },
        {
          "name": "루시안",
          "row": 3,
          "col": 4,
          "stars": 2,
          "items": []
        },
        {
          "name": "진",
          "row": 3,
          "col": 6,
          "stars": 2,
          "items": [
            "무한의 대검",
            "최후의 속삭임",
            "죽음의 검"
          ]
        },
        {
          "name": "블라디미르",
          "row": 2,
          "col": 3,
          "stars": 2,
          "items": [
            "푸른 파수꾼",
            "적응형 투구",
            "모렐로노미콘"
          ]
        }
      ],
      "customLevelBoards": {
        "9": [
          {
            "name": "쓰레쉬",
            "cost": 4,
            "row": 0,
            "col": 4,
            "stars": 2,
            "items": [
              "가고일 돌갑옷",
              "정령의 형상",
              "적응형 투구"
            ],
            "isCarry": true
          },
          {
            "name": "크산테",
            "cost": 3,
            "row": 2,
            "col": 1,
            "stars": 2,
            "items": [],
            "isCarry": false
          },
          {
            "name": "나서스",
            "cost": 2,
            "row": 2,
            "col": 2,
            "stars": 2,
            "items": [],
            "isCarry": false
          },
          {
            "name": "갈리오",
            "cost": 3,
            "row": 2,
            "col": 4,
            "stars": 2,
            "items": [],
            "isCarry": false
          },
          {
            "name": "스미치",
            "cost": 7,
            "row": 2,
            "col": 5,
            "stars": 2,
            "items": [],
            "isCarry": false
          },
          {
            "name": "멜",
            "cost": 4,
            "row": 3,
            "col": 0,
            "stars": 2,
            "items": [],
            "isCarry": false
          },
          {
            "name": "루시안",
            "cost": 2,
            "row": 3,
            "col": 4,
            "stars": 2,
            "items": [],
            "isCarry": false
          },
          {
            "name": "진",
            "cost": 4,
            "row": 3,
            "col": 6,
            "stars": 2,
            "items": [
              "무한의 대검",
              "최후의 속삭임",
              "죽음의 검"
            ],
            "isCarry": true
          },
          {
            "name": "블라디미르",
            "cost": 5,
            "row": 2,
            "col": 3,
            "stars": 2,
            "items": [
              "푸른 파수꾼",
              "적응형 투구",
              "모렐로노미콘"
            ],
            "isCarry": true
          }
        ]
      }
    },
    {
      "id": "a3-xayah",
      "name": "고풍 자야",
      "tier": "A",
      "style": "Fast 8",
      "targetLevel": 8,
      "difficulty": "보통",
      "levelTiming": "3-2 전 자야 확보 → 8렙 자야·오공 2성 안정화 → 9렙 확장",
      "tags": [
        "3-2 전 자야 필수",
        "왼쪽 두루마리 선택",
        "초가스 금지"
      ],
      "buildUpTip": "• 각 보는 법: 반드시 3-2 전에 자야가 떴을 때만 진입.\n• 운영: 재즈 기반에 유미 + 일라오이를 섞어 8렙에서 자야·오공 2성작으로 안정화한 뒤 9렙 진입.\n• 핵심 팁: 두루마리 선택은 반드시 [왼쪽 두루마리], 초가스는 절대 금지!",
      "carries": [
        {
          "name": "자야",
          "role": "메인 캐리",
          "items": [
            "무한의 대검",
            "크라켄의 분노",
            "쇼진의 창"
          ],
          "alt": "최후의 속삭임, 거인 학살자",
          "cost": 4
        },
        {
          "name": "오공",
          "role": "메인 탱커",
          "items": [
            "가고일 돌갑옷",
            "정령의 형상",
            "워모그의 갑옷"
          ],
          "alt": "크라운가드, 수호자의 맹세",
          "cost": 4
        }
      ],
      "units": [
        {
          "name": "오공",
          "row": 0,
          "col": 3,
          "stars": 2,
          "items": [
            "가고일 돌갑옷",
            "정령의 형상",
            "워모그의 갑옷"
          ]
        },
        {
          "name": "갈리오",
          "row": 1,
          "col": 2,
          "stars": 2
        },
        {
          "name": "일라오이",
          "row": 1,
          "col": 3,
          "stars": 2
        },
        {
          "name": "리 신",
          "row": 2,
          "col": 5,
          "stars": 2
        },
        {
          "name": "유미",
          "row": 3,
          "col": 0,
          "stars": 2
        },
        {
          "name": "루시안",
          "row": 3,
          "col": 1,
          "stars": 2
        },
        {
          "name": "잔나",
          "row": 3,
          "col": 5,
          "stars": 2
        },
        {
          "name": "자야",
          "row": 3,
          "col": 6,
          "stars": 2,
          "items": [
            "무한의 대검",
            "크라켄의 분노",
            "쇼진의 창"
          ]
        }
      ],
      "customLevelBoards": null
    },
    {
      "id": "a4-choreo-morde",
      "name": "안무가 모데 밸류",
      "tier": "A",
      "style": "Fast 9",
      "targetLevel": 9,
      "difficulty": "높음",
      "levelTiming": "펜타킬·나르 연승 빌드업 → 9렙 필수 (모데·렐·멜)",
      "tags": [
        "구인수·밤끝 강제",
        "펜타킬 빌드업 필수",
        "1등 고점 덱"
      ],
      "buildUpTip": "• 극단적인 1등 지향 덱: 구인수·밤끝 템각이 첫 번째! 모데 해금 조건이 펜타킬 별 레벨이므로 펜타킬(나르) 빌드업 연승 중일 때 선택.\n• 케일과 차이: 케일로 마감하기 아쉬운 판에 모데가 1등 확률이 훨씬 높음.\n• 주의: 9렙 필수, 5~6등 타협 선택지가 없음.",
      "carries": [
        {
          "name": "모데카이저",
          "role": "메인 캐리",
          "items": [
            "구인수의 격노검",
            "밤의 끝자락",
            "피바라기"
          ],
          "alt": "수은, 거인 학살자",
          "cost": 5
        },
        {
          "name": "렐",
          "role": "메인 탱커",
          "items": [
            "가고일 돌갑옷",
            "용의 발톱",
            "정령의 형상"
          ],
          "alt": "워모그의 갑옷, 수호자의 맹세",
          "cost": 5
        },
        {
          "name": "멜",
          "role": "서브 캐리",
          "items": [
            "공허의 지팡이",
            "모렐로노미콘",
            "쇼진의 창"
          ],
          "alt": "보석 건틀릿, 대천사의 지팡이",
          "cost": 4
        }
      ],
      "units": [
        {
          "name": "렐",
          "row": 0,
          "col": 1,
          "stars": 2,
          "items": [
            "가고일 돌갑옷",
            "용의 발톱",
            "정령의 형상"
          ]
        },
        {
          "name": "올라프",
          "row": 0,
          "col": 2,
          "stars": 2
        },
        {
          "name": "요릭",
          "row": 0,
          "col": 3,
          "stars": 2
        },
        {
          "name": "가렌",
          "row": 0,
          "col": 4,
          "stars": 2,
          "items": [
            "정령의 형상",
            "스테락의 도전",
            "스테락의 도전"
          ]
        },
        {
          "name": "모데카이저",
          "row": 2,
          "col": 6,
          "stars": 2,
          "items": [
            "구인수의 격노검",
            "밤의 끝자락",
            "피바라기"
          ]
        },
        {
          "name": "니달리",
          "row": 3,
          "col": 0,
          "stars": 2,
          "items": [
            "도적의 장갑"
          ]
        },
        {
          "name": "카서스",
          "row": 3,
          "col": 4,
          "stars": 2
        },
        {
          "name": "비에고",
          "row": 3,
          "col": 5,
          "stars": 2
        },
        {
          "name": "멜",
          "row": 3,
          "col": 6,
          "stars": 2,
          "items": [
            "공허의 지팡이",
            "모렐로노미콘",
            "쇼진의 창"
          ]
        }
      ],
      "customLevelBoards": null
    },
    {
      "id": "a5-locke-aurora",
      "name": "알리스타 오로라",
      "tier": "A",
      "style": "Fast 8",
      "targetLevel": 8,
      "difficulty": "보통",
      "levelTiming": "아이템 증강 피관리 → 4스테이지 초반 파이크 해금 → 8렙 완성",
      "tags": [
        "알리스타 3수맹",
        "파이크 해금",
        "진형 유지"
      ],
      "buildUpTip": "• 각 보는 법: 알리스타 수호자의 맹세 각이나 진형 유지 같은 증강이 떴을 때.\n• 운영: 아이템 증강을 고르고 템을 아끼지 말고 전부 써서 피 관리 → 4스테이지 초반 파이크 해금 후 8렙 완성.",
      "carries": [
        {
          "name": "오로라",
          "role": "메인 캐리",
          "items": [
            "쇼진의 창",
            "내셔의 이빨",
            "보석 건틀릿"
          ],
          "alt": "라바돈의 죽음모자, 대천사의 지팡이",
          "cost": 4
        },
        {
          "name": "알리스타",
          "role": "메인 탱커",
          "items": [
            "수호자의 맹세",
            "수호자의 맹세",
            "수호자의 맹세"
          ],
          "alt": "가고일 돌갑옷, 워모그의 갑옷",
          "cost": 4
        },
        {
          "name": "멜",
          "role": "서브/유틸",
          "items": [
            "공허의 지팡이",
            "모렐로노미콘",
            "쇼진의 창"
          ],
          "alt": "도적의 장갑(로크)",
          "cost": 4
        }
      ],
      "units": [
        {
          "name": "알리스타",
          "row": 0,
          "col": 1,
          "stars": 2,
          "items": [
            "수호자의 맹세",
            "수호자의 맹세",
            "수호자의 맹세"
          ]
        },
        {
          "name": "로크",
          "row": 0,
          "col": 2,
          "stars": 2,
          "items": [
            "도적의 장갑"
          ]
        },
        {
          "name": "갈리오",
          "row": 0,
          "col": 3,
          "stars": 2
        },
        {
          "name": "스웨인",
          "row": 0,
          "col": 4,
          "stars": 2
        },
        {
          "name": "바드",
          "row": 3,
          "col": 0,
          "stars": 2
        },
        {
          "name": "멜",
          "row": 3,
          "col": 4,
          "stars": 2,
          "items": [
            "공허의 지팡이",
            "모렐로노미콘",
            "쇼진의 창"
          ]
        },
        {
          "name": "오로라",
          "row": 3,
          "col": 5,
          "stars": 2,
          "items": [
            "쇼진의 창",
            "내셔의 이빨",
            "보석 건틀릿"
          ]
        },
        {
          "name": "파이크",
          "row": 3,
          "col": 6,
          "stars": 2
        }
      ],
      "customLevelBoards": null
    },
    {
      "id": "a6-ashe-reroll",
      "name": "애쉬 리롤",
      "tier": "A",
      "style": "리롤",
      "targetLevel": 6,
      "difficulty": "쉬움",
      "levelTiming": "직스 2성 스타트 → 6렙 리롤 (애쉬·애니·룰루 3성)",
      "tags": [
        "직스 2성 필수",
        "키아나·잭스 카운터",
        "3스테이지 최강"
      ],
      "buildUpTip": "• 너프에도 A티어인 이유: 키아나·잭스 상대로 상성이 좋고 3스테이지 2성만 붙어도 둘 다 이김.\n• 주의: 고점은 낮고 3스테이지 파워로 굴리는 덱! 3스테이지에 지면 밸류가 없으므로 반드시 [직스 2성]이 떴을 때만 진입.",
      "carries": [
        {
          "name": "애쉬",
          "role": "메인 캐리",
          "items": [
            "무한의 대검",
            "최후의 속삭임",
            "구인수의 격노검"
          ],
          "alt": "크라켄의 분노, 죽음의 검",
          "cost": 2
        },
        {
          "name": "애니",
          "role": "메인 탱커",
          "items": [
            "가고일 돌갑옷",
            "적응형 투구",
            "용의 발톱"
          ],
          "alt": "정령의 형상, 굳건한 심장",
          "cost": 2
        },
        {
          "name": "룰루",
          "role": "서브 캐리",
          "items": [
            "쇼진의 창",
            "대천사의 지팡이",
            "푸른 파수꾼"
          ],
          "alt": "보석 건틀릿, 라바돈의 죽음모자",
          "cost": 2
        }
      ],
      "units": [
        {
          "name": "애니",
          "row": 0,
          "col": 3,
          "stars": 3,
          "items": [
            "가고일 돌갑옷",
            "적응형 투구",
            "용의 발톱"
          ]
        },
        {
          "name": "타릭",
          "row": 1,
          "col": 1,
          "stars": 2
        },
        {
          "name": "신드라",
          "row": 2,
          "col": 0,
          "stars": 2
        },
        {
          "name": "애쉬",
          "row": 3,
          "col": 0,
          "stars": 3,
          "items": [
            "무한의 대검",
            "최후의 속삭임",
            "구인수의 격노검"
          ]
        },
        {
          "name": "룰루",
          "row": 3,
          "col": 1,
          "stars": 3,
          "items": [
            "쇼진의 창",
            "대천사의 지팡이",
            "푸른 파수꾼"
          ]
        },
        {
          "name": "직스",
          "row": 3,
          "col": 6,
          "stars": 2
        }
      ],
      "customLevelBoards": null
    },
    {
      "id": "a7-4jug-vayne",
      "name": "4전쟁 베인",
      "tier": "A",
      "style": "Fast 8",
      "targetLevel": 9,
      "difficulty": "보통",
      "levelTiming": "돈·전투 증강 빌드업 → 8렙 4전쟁 4재주꾼 완성 → 9렙 파이크 추가",
      "tags": [
        "진형 유지·방마저 전투 증강",
        "4코 탱커 2명",
        "강한 빌드업"
      ],
      "buildUpTip": "• 베인 그브와 차이: 파이크 해금이 없어 초반 빌드업이 더 강함.\n• 증강 선택: 4코 탱커(요릭·자크)를 2명 써서 아이템 증강 효율은 떨어짐 → 돈 증강, 전투 증강(진형 유지·버강·방마저) 위주로 선택!\n• 9렙에 파이크를 추가해 3락 완성.",
      "carries": [
        {
          "name": "베인",
          "role": "메인 캐리",
          "items": [
            "구인수의 격노검",
            "크라켄의 분노",
            "거인 학살자"
          ],
          "alt": "최후의 속삭임(드레이븐 미장착 시), 무한의 대검",
          "cost": 4
        },
        {
          "name": "자크",
          "role": "메인 탱커",
          "items": [
            "수호자의 맹세",
            "가고일 돌갑옷",
            "저녁갑주"
          ],
          "alt": "정령의 형상, 워모그의 갑옷",
          "cost": 4
        },
        {
          "name": "드레이븐",
          "role": "서브/방깎",
          "items": [
            "최후의 속삭임"
          ],
          "alt": "붉은 덩굴정령",
          "cost": 3
        }
      ],
      "units": [
        {
          "name": "올라프",
          "row": 0,
          "col": 0,
          "stars": 2
        },
        {
          "name": "브라움",
          "row": 0,
          "col": 1,
          "stars": 2
        },
        {
          "name": "요릭",
          "row": 0,
          "col": 3,
          "stars": 2
        },
        {
          "name": "자크",
          "row": 0,
          "col": 4,
          "stars": 2,
          "items": [
            "수호자의 맹세",
            "가고일 돌갑옷",
            "저녁갑주"
          ]
        },
        {
          "name": "나르",
          "row": 3,
          "col": 0,
          "stars": 2
        },
        {
          "name": "파이크",
          "row": 3,
          "col": 2,
          "stars": 2
        },
        {
          "name": "드레이븐",
          "row": 3,
          "col": 4,
          "stars": 2,
          "items": [
            "최후의 속삭임"
          ]
        },
        {
          "name": "베인",
          "row": 3,
          "col": 5,
          "stars": 2,
          "items": [
            "구인수의 격노검",
            "크라켄의 분노",
            "거인 학살자"
          ]
        },
        {
          "name": "트위스티드 페이트",
          "row": 3,
          "col": 6,
          "stars": 2
        }
      ],
      "customLevelBoards": null
    },
    {
      "id": "b1-viego-reroll",
      "name": "비에고 리롤",
      "tier": "B",
      "style": "리롤",
      "targetLevel": 8,
      "difficulty": "높음",
      "levelTiming": "2-1 비에고 연승 → 7~8렙 비에고 3성 리롤",
      "tags": [
        "징총 + 비에고 2성",
        "연승 필수 (반등 불가)"
      ],
      "buildUpTip": "• 각 보는 법: 2-1에 비에고가 뜨고 연승일 때, 혹은 황금 징수의 총 + 비에고 2성이 빨리 떴을 때만 진입.\n• 주의: 반등이 절대 불가능한 덱이므로 조건이 안 맞으면 절대 억지로 가면 안 됨.",
      "carries": [
        {
          "name": "비에고",
          "role": "메인 캐리",
          "items": [
            "밤의 끝자락",
            "거인의 결의",
            "정의의 손길"
          ],
          "alt": "황금 징수의 총, 피바라기",
          "cost": 3
        },
        {
          "name": "브라이어",
          "role": "서브 캐리",
          "items": [
            "피바라기",
            "스테락의 도전",
            "거인의 결의"
          ],
          "alt": "밤의 끝자락",
          "cost": 3
        },
        {
          "name": "아무무",
          "role": "메인 탱커",
          "items": [
            "가고일 돌갑옷",
            "굳건한 심장",
            "수호자의 맹세"
          ],
          "alt": "정령의 형상, 워모그의 갑옷",
          "cost": 3
        }
      ],
      "units": [
        {
          "name": "아무무",
          "row": 0,
          "col": 4,
          "stars": 2,
          "items": [
            "가고일 돌갑옷",
            "굳건한 심장",
            "수호자의 맹세"
          ]
        },
        {
          "name": "가렌",
          "row": 2,
          "col": 6,
          "stars": 2,
          "items": [
            "저녁갑주",
            "태양불꽃 망토"
          ]
        },
        {
          "name": "요네",
          "row": 3,
          "col": 0,
          "stars": 2
        },
        {
          "name": "케인",
          "row": 3,
          "col": 1,
          "stars": 2
        },
        {
          "name": "카밀",
          "row": 3,
          "col": 2,
          "stars": 2
        },
        {
          "name": "야스오",
          "row": 3,
          "col": 3,
          "stars": 2
        },
        {
          "name": "브라이어",
          "row": 3,
          "col": 5,
          "stars": 2,
          "items": [
            "피바라기",
            "스테락의 도전",
            "거인의 결의"
          ]
        },
        {
          "name": "비에고",
          "row": 3,
          "col": 6,
          "stars": 3,
          "items": [
            "밤의 끝자락",
            "거인의 결의",
            "정의의 손길"
          ]
        }
      ],
      "customLevelBoards": null
    },
    {
      "id": "b2-ionic-jinx",
      "name": "Ionic 징크스",
      "tier": "B",
      "style": "Fast 9",
      "targetLevel": 9,
      "difficulty": "높음",
      "levelTiming": "7~8렙 7 Ionic 보상 3~4회 수령 → 9렙 5코 2성(미포·그웬)",
      "tags": [
        "7 Ionic 보상 3~4번",
        "구인수 연승",
        "미포 2성 고점"
      ],
      "buildUpTip": "• 각 보는 법: 구인수 + 연승 + Ionic 기반일 때 7렙(또는 피 많은 8렙)에 7 Ionic을 켜고 보상을 최소 3~4번 받기.\n• 고점: 9렙에서 그웬·미스 포츈 등 5코 2성작을 완성하면 폭발적인 고점.",
      "carries": [
        {
          "name": "징크스",
          "role": "메인 캐리",
          "items": [
            "구인수의 격노검",
            "최후의 속삭임",
            "무한의 대검"
          ],
          "alt": "크라켄의 분노, 거인 학살자",
          "cost": 4
        },
        {
          "name": "그웬",
          "role": "서브 캐리",
          "items": [
            "이온 충격기",
            "보석 건틀릿",
            "정의의 손길"
          ],
          "alt": "마법공학 총검, 라바돈의 죽음모자",
          "cost": 5
        },
        {
          "name": "쉬바나",
          "role": "메인 탱커",
          "items": [
            "워모그의 갑옷",
            "가고일 돌갑옷",
            "정령의 형상"
          ],
          "alt": "용의 발톱, 크라운가드",
          "cost": 4
        }
      ],
      "units": [
        {
          "name": "쉬바나",
          "row": 0,
          "col": 3,
          "stars": 2,
          "items": [
            "워모그의 갑옷",
            "가고일 돌갑옷",
            "정령의 형상"
          ]
        },
        {
          "name": "티버",
          "row": 1,
          "col": 2,
          "stars": 2
        },
        {
          "name": "레오나",
          "row": 1,
          "col": 3,
          "stars": 2
        },
        {
          "name": "엘리스",
          "row": 2,
          "col": 2,
          "stars": 2
        },
        {
          "name": "그웬",
          "row": 2,
          "col": 3,
          "stars": 2,
          "items": [
            "이온 충격기",
            "보석 건틀릿",
            "정의의 손길"
          ]
        },
        {
          "name": "애니",
          "row": 2,
          "col": 4,
          "stars": 2
        },
        {
          "name": "징크스",
          "row": 3,
          "col": 0,
          "stars": 2,
          "items": [
            "구인수의 격노검",
            "최후의 속삭임",
            "무한의 대검"
          ]
        },
        {
          "name": "미스 포츈",
          "row": 3,
          "col": 2,
          "stars": 2
        },
        {
          "name": "오로라",
          "row": 3,
          "col": 6,
          "stars": 2
        }
      ],
      "customLevelBoards": null
    },
    {
      "id": "b3-jazz-jinx",
      "name": "재즈 징크스",
      "tier": "B",
      "style": "Fast 9",
      "targetLevel": 9,
      "difficulty": "보통",
      "levelTiming": "4스테이지 강한 템포 → 피빨로 2~4등 순방 지향",
      "tags": [
        "4스테이지 템포",
        "유미 아이템 효율",
        "순방형"
      ],
      "buildUpTip": "• 특징: 유미가 강해 아이템 효율이 좋고 4스테이지 템포 잡기 무난함.\n• 한계: EDM 잭스나 완성된 리롤덱·밸류덱에 상성이 밀려 1~2등은 어렵고, 4스테이지 피빨로 2·3·4등 순방하는 덱.",
      "carries": [
        {
          "name": "징크스",
          "role": "메인 AD",
          "items": [
            "크라켄의 분노",
            "무한의 대검",
            "구인수의 격노검"
          ],
          "alt": "최후의 속삭임",
          "cost": 4
        },
        {
          "name": "유미",
          "role": "메인 AP",
          "items": [
            "푸른 파수꾼",
            "보석 건틀릿",
            "마법공학 총검"
          ],
          "alt": "쇼진의 창, 라바돈의 죽음모자",
          "cost": 4
        },
        {
          "name": "쉬바나",
          "role": "메인 탱커",
          "items": [
            "가고일 돌갑옷",
            "수호자의 맹세",
            "저녁갑주"
          ],
          "alt": "정령의 형상, 워모그의 갑옷",
          "cost": 4
        }
      ],
      "units": [
        {
          "name": "갈리오",
          "row": 0,
          "col": 1,
          "stars": 2
        },
        {
          "name": "애니",
          "row": 0,
          "col": 2,
          "stars": 2
        },
        {
          "name": "브라움",
          "row": 0,
          "col": 3,
          "stars": 2
        },
        {
          "name": "쉬바나",
          "row": 0,
          "col": 4,
          "stars": 2,
          "items": [
            "가고일 돌갑옷",
            "수호자의 맹세",
            "저녁갑주"
          ]
        },
        {
          "name": "유미",
          "row": 3,
          "col": 0,
          "stars": 2,
          "items": [
            "푸른 파수꾼",
            "보석 건틀릿",
            "마법공학 총검"
          ]
        },
        {
          "name": "멜",
          "row": 3,
          "col": 2,
          "stars": 2,
          "items": [
            "공허의 지팡이",
            "모렐로노미콘"
          ]
        },
        {
          "name": "루시안",
          "row": 3,
          "col": 4,
          "stars": 2
        },
        {
          "name": "스미치",
          "row": 3,
          "col": 5,
          "stars": 2,
          "items": [
            "피바라기",
            "스테락의 도전"
          ]
        },
        {
          "name": "징크스",
          "row": 3,
          "col": 6,
          "stars": 2,
          "items": [
            "크라켄의 분노",
            "무한의 대검",
            "구인수의 격노검"
          ]
        }
      ],
      "customLevelBoards": null
    },
    {
      "id": "b4-malzahar",
      "name": "말자하",
      "tier": "B",
      "style": "리롤",
      "targetLevel": 8,
      "difficulty": "보통",
      "levelTiming": "신동 상징 + 초반 빠른 말자하 → 7~8렙 말자하 3성",
      "tags": [
        "신동 상징 필수",
        "초반 말자하",
        "5신동"
      ],
      "buildUpTip": "• 각 보는 법: 반드시 [신동 상징]이 있고 초반에 말자하가 빨리 떴을 때만 추천.\n• 이유: 5신동은 저코스트 비중이 높아 상징 없이는 밸류가 부족함.",
      "carries": [
        {
          "name": "말자하",
          "role": "메인 캐리",
          "items": [
            "라바돈의 죽음모자",
            "보석 건틀릿",
            "대천사의 지팡이"
          ],
          "alt": "공허의 지팡이, 쇼진의 창",
          "cost": 3
        },
        {
          "name": "알룬",
          "role": "서브/치감",
          "items": [
            "모렐로노미콘",
            "푸른 파수꾼",
            "공허의 지팡이"
          ],
          "alt": "쇼진의 창",
          "cost": 4
        },
        {
          "name": "아무무",
          "role": "메인 탱커",
          "items": [
            "가고일 돌갑옷",
            "정령의 형상",
            "용의 발톱"
          ],
          "alt": "워모그의 갑옷, 크라운가드",
          "cost": 3
        }
      ],
      "units": [
        {
          "name": "아무무",
          "row": 0,
          "col": 3,
          "stars": 2,
          "items": [
            "가고일 돌갑옷",
            "정령의 형상",
            "용의 발톱"
          ]
        },
        {
          "name": "문도 박사",
          "row": 2,
          "col": 2,
          "stars": 2
        },
        {
          "name": "에코",
          "row": 2,
          "col": 3,
          "stars": 2
        },
        {
          "name": "브라움",
          "row": 2,
          "col": 4,
          "stars": 2
        },
        {
          "name": "니코",
          "row": 3,
          "col": 3,
          "stars": 2
        },
        {
          "name": "럭스",
          "row": 3,
          "col": 4,
          "stars": 2
        },
        {
          "name": "알룬",
          "row": 3,
          "col": 5,
          "stars": 2,
          "items": [
            "모렐로노미콘",
            "푸른 파수꾼",
            "공허의 지팡이"
          ]
        },
        {
          "name": "말자하",
          "row": 3,
          "col": 6,
          "stars": 3,
          "items": [
            "라바돈의 죽음모자",
            "보석 건틀릿",
            "대천사의 지팡이"
          ]
        }
      ],
      "customLevelBoards": null
    },
    {
      "id": "b5-td-senna",
      "name": "트루 대미지 세나",
      "tier": "B",
      "style": "리롤",
      "targetLevel": 8,
      "difficulty": "보통",
      "levelTiming": "초반 세나·야스오 확보 → 7~8렙 세나 3성 + 5 트루 대미지",
      "tags": [
        "5 트루 대미지",
        "세나·야스오 쌍캐리",
        "쌍쇼진"
      ],
      "buildUpTip": "• 각 보는 법: 초반에 세나와 야스오가 잘 붙고 쇼진·인피 등 AD 스킬템이 갖춰졌을 때.\n• 핵심: 아무무 원탱 + 야스오·아칼리 앞라인 교란 + 세나 후방 쌍쇼진 폭딜.",
      "carries": [
        {
          "name": "세나",
          "role": "메인 캐리",
          "items": [
            "쇼진의 창",
            "무한의 대검",
            "쇼진의 창"
          ],
          "alt": "최후의 속삭임, 죽음의 검",
          "cost": 3
        },
        {
          "name": "야스오",
          "role": "서브 캐리",
          "items": [
            "피바라기",
            "거인의 결의",
            "스테락의 도전"
          ],
          "alt": "밤의 끝자락",
          "cost": 4
        },
        {
          "name": "아무무",
          "role": "메인 탱커",
          "items": [
            "가고일 돌갑옷",
            "정령의 형상",
            "굳건한 심장"
          ],
          "alt": "워모그의 갑옷",
          "cost": 3
        }
      ],
      "units": [
        {
          "name": "아무무",
          "row": 0,
          "col": 4,
          "stars": 2,
          "items": [
            "가고일 돌갑옷",
            "정령의 형상",
            "굳건한 심장"
          ]
        },
        {
          "name": "야스오",
          "row": 2,
          "col": 5,
          "stars": 2,
          "items": [
            "피바라기",
            "거인의 결의",
            "스테락의 도전"
          ]
        },
        {
          "name": "에코",
          "row": 3,
          "col": 0,
          "stars": 2
        },
        {
          "name": "케넨",
          "row": 3,
          "col": 1,
          "stars": 2
        },
        {
          "name": "요네",
          "row": 3,
          "col": 2,
          "stars": 2
        },
        {
          "name": "아칼리 (True Damage)",
          "row": 3,
          "col": 4,
          "stars": 2,
          "items": [
            "밤의 끝자락",
            "타격대의 철퇴"
          ]
        },
        {
          "name": "자야",
          "row": 3,
          "col": 5,
          "stars": 2,
          "items": [
            "최후의 속삭임"
          ]
        },
        {
          "name": "세나",
          "row": 3,
          "col": 6,
          "stars": 3,
          "items": [
            "쇼진의 창",
            "무한의 대검",
            "쇼진의 창"
          ]
        }
      ],
      "customLevelBoards": null
    },
    {
      "id": "b6-yuumi-ahri",
      "name": "유미 아리",
      "tier": "B",
      "style": "Fast 9",
      "targetLevel": 9,
      "difficulty": "보통",
      "levelTiming": "AP 마나템 빌드업 → 8렙 안정화 → 9렙 스미치·가렌 완성",
      "tags": [
        "5앞라인 + AP 쌍캐리",
        "유미 치감·파쇄",
        "9렙 고밸류"
      ],
      "buildUpTip": "• 각 보는 법: 쇼진·보석 건틀릿 등 AP 템이 잘 나왔고 앞라인(레오나·가렌·크산테)이 단단하게 잡힐 때.\n• 운영: 유미가 모렐로·공허로 치감/마저깎을 담당하고 아리가 메인 폭딜, 9렙에 스미치로 밸류 완성.",
      "carries": [
        {
          "name": "아리",
          "role": "메인 캐리",
          "items": [
            "쇼진의 창",
            "보석 건틀릿",
            "대천사의 지팡이"
          ],
          "alt": "라바돈의 죽음모자, 푸른 파수꾼",
          "cost": 4
        },
        {
          "name": "유미",
          "role": "서브/치감",
          "items": [
            "모렐로노미콘",
            "공허의 지팡이",
            "쇼진의 창"
          ],
          "alt": "푸른 파수꾼",
          "cost": 4
        },
        {
          "name": "레오나",
          "role": "메인 탱커",
          "items": [
            "가고일 돌갑옷",
            "정령의 형상",
            "저녁갑주"
          ],
          "alt": "워모그의 갑옷",
          "cost": 4
        }
      ],
      "units": [
        {
          "name": "가렌",
          "row": 0,
          "col": 1,
          "stars": 2,
          "items": [
            "태양불꽃 망토",
            "스테락의 도전",
            "덤불 조끼"
          ]
        },
        {
          "name": "크산테",
          "row": 0,
          "col": 2,
          "stars": 2
        },
        {
          "name": "일라오이",
          "row": 0,
          "col": 3,
          "stars": 2
        },
        {
          "name": "갈리오",
          "row": 0,
          "col": 4,
          "stars": 2
        },
        {
          "name": "레오나",
          "row": 0,
          "col": 5,
          "stars": 2,
          "items": [
            "가고일 돌갑옷",
            "정령의 형상",
            "저녁갑주"
          ]
        },
        {
          "name": "루시안",
          "row": 3,
          "col": 0,
          "stars": 2
        },
        {
          "name": "유미",
          "row": 3,
          "col": 4,
          "stars": 2,
          "items": [
            "모렐로노미콘",
            "공허의 지팡이",
            "쇼진의 창"
          ]
        },
        {
          "name": "스미치",
          "row": 3,
          "col": 5,
          "stars": 2,
          "items": [
            "도적의 장갑"
          ]
        },
        {
          "name": "아리",
          "row": 3,
          "col": 6,
          "stars": 2,
          "items": [
            "쇼진의 창",
            "보석 건틀릿",
            "대천사의 지팡이"
          ]
        }
      ],
      "customLevelBoards": null
    },
    {
      "id": "b7-6jug-yuumi",
      "name": "6전쟁 유미",
      "tier": "B",
      "style": "Fast 8",
      "targetLevel": 8,
      "difficulty": "보통",
      "levelTiming": "전쟁기계 + 비치 팝 빌드업 → 8렙 6전쟁기계 유미·탈리야 완성",
      "tags": [
        "6전쟁기계 단단한 앞라인",
        "비치 팝 악기 버프",
        "탈리야 서브 캐리"
      ],
      "buildUpTip": "• 각 보는 법: 전쟁기계 앞라인과 마나·AP 템(푸른 파수꾼·대천사)이 잘 잡혔을 때.\n• 핵심: 6전쟁기계로 시간을 오래 끌며 유미·탈리야가 대천사 스택을 쌓아 후반 뒷심으로 밀어붙이는 구도.",
      "carries": [
        {
          "name": "유미",
          "role": "메인 캐리",
          "items": [
            "푸른 파수꾼",
            "대천사의 지팡이",
            "공허의 지팡이"
          ],
          "alt": "보석 건틀릿, 모렐로노미콘",
          "cost": 4
        },
        {
          "name": "탈리야",
          "role": "서브 캐리",
          "items": [
            "쇼진의 창",
            "보석 건틀릿",
            "대천사의 지팡이"
          ],
          "alt": "라바돈의 죽음모자",
          "cost": 5
        },
        {
          "name": "자크",
          "role": "메인 탱커",
          "items": [
            "가고일 돌갑옷",
            "수호자의 맹세",
            "정령의 형상"
          ],
          "alt": "워모그의 갑옷",
          "cost": 4
        }
      ],
      "units": [
        {
          "name": "요릭",
          "row": 0,
          "col": 3,
          "stars": 2
        },
        {
          "name": "자크",
          "row": 0,
          "col": 4,
          "stars": 2,
          "items": [
            "가고일 돌갑옷",
            "수호자의 맹세",
            "정령의 형상"
          ]
        },
        {
          "name": "브라움",
          "row": 1,
          "col": 2,
          "stars": 2
        },
        {
          "name": "애니",
          "row": 1,
          "col": 4,
          "stars": 2
        },
        {
          "name": "타릭",
          "row": 2,
          "col": 3,
          "stars": 2
        },
        {
          "name": "탈리야",
          "row": 2,
          "col": 4,
          "stars": 2,
          "items": [
            "쇼진의 창",
            "보석 건틀릿",
            "대천사의 지팡이"
          ]
        },
        {
          "name": "에코",
          "row": 3,
          "col": 0,
          "stars": 2
        },
        {
          "name": "유미",
          "row": 3,
          "col": 6,
          "stars": 2,
          "items": [
            "푸른 파수꾼",
            "대천사의 지팡이",
            "공허의 지팡이"
          ]
        }
      ],
      "customLevelBoards": null
    },
    {
      "id": "b8-bard-reroll",
      "name": "바드 리롤",
      "tier": "B",
      "style": "리롤",
      "targetLevel": 7,
      "difficulty": "보통",
      "levelTiming": "7렙 바드 3성 리롤 (아무무 원탱 + 멜 치감·파쇄)",
      "tags": [
        "7렙 바드 3성",
        "아무무 원탱",
        "총검·내셔·보건"
      ],
      "buildUpTip": "• 각 보는 법: 초반에 바드가 많이 뜨고 보석 건틀릿·총검·내셔의 이빨 각이 좋을 때.\n• 운영: 7렙에서 바드 3성을 찍고 아무무 원탱 + 멜 치감/파쇄 조합으로 중후반을 압박.",
      "carries": [
        {
          "name": "바드",
          "role": "메인 캐리",
          "items": [
            "보석 건틀릿",
            "마법공학 총검",
            "내셔의 이빨"
          ],
          "alt": "쇼진의 창, 구인수의 격노검",
          "cost": 3
        },
        {
          "name": "아무무",
          "role": "메인 탱커",
          "items": [
            "가고일 돌갑옷",
            "굳건한 심장",
            "정령의 형상"
          ],
          "alt": "워모그의 갑옷",
          "cost": 3
        },
        {
          "name": "멜",
          "role": "서브/치감",
          "items": [
            "모렐로노미콘",
            "공허의 지팡이",
            "쇼진의 창"
          ],
          "alt": "대천사의 지팡이",
          "cost": 4
        }
      ],
      "units": [
        {
          "name": "아무무",
          "row": 0,
          "col": 3,
          "stars": 2,
          "items": [
            "가고일 돌갑옷",
            "굳건한 심장",
            "정령의 형상"
          ]
        },
        {
          "name": "크산테",
          "row": 2,
          "col": 1,
          "stars": 2
        },
        {
          "name": "갈리오",
          "row": 2,
          "col": 2,
          "stars": 2
        },
        {
          "name": "스웨인",
          "row": 2,
          "col": 3,
          "stars": 2
        },
        {
          "name": "잭스",
          "row": 2,
          "col": 4,
          "stars": 2
        },
        {
          "name": "바드",
          "row": 3,
          "col": 0,
          "stars": 3,
          "items": [
            "보석 건틀릿",
            "마법공학 총검",
            "내셔의 이빨"
          ]
        },
        {
          "name": "멜",
          "row": 3,
          "col": 2,
          "stars": 2,
          "items": [
            "모렐로노미콘",
            "공허의 지팡이",
            "쇼진의 창"
          ]
        }
      ],
      "customLevelBoards": null
    }
  ],
  "videos": [
    {
      "id": "v_mxzmggyxoywq",
      "youtuberId": "",
      "channelName": "실력과운",
      "title": "【롤체】같은 덱인데 왜 나만 8등일까? 19.2b 완벽 정리",
      "topic": "팁 영상",
      "start": 0,
      "videoId": "_OJqtpfIz5I",
      "url": "https://youtu.be/_OJqtpfIz5I?si=rqPpY6Z8CSqqkbr_",
      "summary": "",
      "metaSynced": true
    },
    {
      "id": "v1",
      "youtuberId": "",
      "channelName": "발명 [롤토체스]",
      "title": "【롤토체스 강의】19.2B 패치 메타 총정리",
      "topic": "운영법",
      "start": 0,
      "videoId": "nakEH9YO0v4",
      "url": "https://youtu.be/nakEH9YO0v4?si=0gjjvjJEuQcY9iDv",
      "metaSynced": true
    },
    {
      "id": "v2",
      "youtuberId": "",
      "channelName": "하논코치",
      "title": "19.2B 현메타 티어 올리는 법🔥 [롤토체스 강의]",
      "topic": "덱 공략",
      "start": 0,
      "videoId": "tHoP5edS9ug",
      "url": "https://youtu.be/tHoP5edS9ug?si=n86ZhfT6A454sFsX",
      "metaSynced": true
    },
    {
      "id": "v4",
      "youtuberId": "",
      "channelName": "하논코치",
      "title": "'난 롤체를 잘하고싶다'🔥 진심인 사람들에게",
      "topic": "운영법",
      "start": 0,
      "videoId": "bn0o8e5sJLs",
      "url": "https://youtu.be/bn0o8e5sJLs?si=xZrYZpWlJWh9e5SL",
      "metaSynced": true
    }
  ],
  "tips": [
    {
      "id": "t-smeech-calc",
      "title": "스미치 해금 계산기 (9특성 자동 조합 도구)",
      "author": "개발자",
      "category": "필수 도구",
      "pinned": true,
      "tags": [
        "스미치",
        "해금 계산기",
        "9특성",
        "19.2b"
      ],
      "updatedAt": "2026-12-23",
      "likes": 10,
      "linkUrl": "https://lolchess.gg/set19/smeech-unlock",
      "linkLabel": "스미치 해금 계산기 열기",
      "content": "7코스트 스미치 해금 조건(고유 특성이 아닌 특성 9개 이상 활성화 · 9레벨)을 현재 보유 기물과 상징 기준으로 빠르게 계산해 주는 필수 웹 도구입니다."
    },
    {
      "id": "t1",
      "title": "친구들 내전 & 랭크 올릴 때 1순위 원칙 (피 관리!)",
      "author": "개발자",
      "category": "친구들 전용",
      "pinned": true,
      "tags": [
        "기초",
        "순방",
        "19.2b"
      ],
      "updatedAt": "2026-12-22",
      "likes": 6,
      "content": "1) 2-1에 방향이 안 잡혀도 \"워모그 / 크라운가드 / 쇼진\" 같은 범용 아이템은 절대 아끼지 말고 먼저 만드세요.\n2) 3라운드 체력이 70 미만으로 떨어지면 무리하게 9렙 보지 말고 7~8렙에서 안정화하는 게 랭크 평균 등수를 훨씬 높여줍니다.\n3) 매 라운드 정찰해서 리롤 덱 2명 이상 겹치면 바로 빠져나오세요!"
    },
    {
      "id": "t2",
      "title": "패치 19.2b 핫픽스 간단 메모",
      "author": "개발자",
      "category": "패치 메모",
      "pinned": true,
      "tags": [
        "19.2b",
        "밸런스",
        "핫픽스"
      ],
      "updatedAt": "2026-12-19",
      "likes": 4,
      "content": "• 애니 / 애쉬 / 룰루, 잭스 등 초반 과하게 강했던 리롤·탱커 라인이 소폭 하향되었습니다.\n• 그래도 빈집이면 애쉬&룰루는 여전히 순방 1티어!\n• 요즘 1등 고점은 펜타킬 모데카이저(9렙 밸류)랑 유물 뜬 멜(역병의 보석)이 최강입니다."
    },
    {
      "id": "t3",
      "title": "유물 모루 열었을 때 고민되면 이 순서로 집기",
      "author": "개발자",
      "category": "아이템/유물",
      "pinned": false,
      "tags": [
        "유물",
        "역병의 보석",
        "마나자네"
      ],
      "updatedAt": "2026-12-18",
      "likes": 5,
      "content": "1티어 (보이면 거의 무조건): 역병의 보석, 마나자네, 거물의 갑옷(초반), 황금 수집가(초반)\n2티어 (상황 좋으면 1등): 존야의 역설, 저격수의 집중\n3티어 (탱커/빈 슬롯 채우기): 빛의 방패 왕관, 죽음불꽃 손아귀"
    }
  ],
  "cheese": [
    {
      "id": "ch1",
      "title": "역병의 보석 멜 (무한 스킬 난사)",
      "badge": "유물 날먹",
      "powerScore": 98,
      "riskLabel": "핫픽스 주의",
      "patch": "19.2b",
      "required": "유물 [역병의 보석] + 멜 + 쇼진의 창 또는 마나자네",
      "whyStrong": "멜의 넓은 광역·다단 마법 피해가 역병의 보석과 만나 적 마법 저항력을 0까지 깎아 버리고, 이후 틱마다 마나가 폭풍 회복되어 스킬을 쉴 새 없이 난사합니다.",
      "steps": [
        "유물 모루 / 대장간 증강에서 역병의 보석이 보이면 최우선 선택",
        "초반에는 광역/지속 마법 피해 2~3코 기물에 임시로 장착해 연승 피관리",
        "8~9렙 도달 후 멜에게 역병의 보석 + 쇼진의 창 + 모렐로노미콘 장착, 앞라인 탱커만 세워두기"
      ],
      "source": "MetaTFT Outliers · 커뮤니티 모니터링",
      "sourceUrl": "https://www.metatft.com/comps",
      "updatedAt": "2026-12-22 19:40 KST"
    },
    {
      "id": "ch2",
      "title": "마나자네 룰루 / 세라핀 속사 포격",
      "badge": "유물 날먹",
      "powerScore": 91,
      "riskLabel": "조건부 S+",
      "patch": "19.2b",
      "required": "유물 [마나자네] + 룰루 또는 세라핀 + 공허의 지팡이",
      "whyStrong": "전투 시작 직후 첫 스킬을 시전하자마자 5초 동안 마나 120이 회복되어 상대 뒷라인이 반응하기 전에 광역 마법 딜로 터뜨립니다.",
      "steps": [
        "초반 마나자네 확보 시 AP 리롤/운영 유연하게 선택",
        "공허의 지팡이(마저 파쇄)를 같이 넣어 초반 폭발력 극대화",
        "상대 핵심 딜러 대각선 끝자리에 배치해 스킬 각을 최대한 넓히기"
      ],
      "source": "TFT Labs · YouTube 팁 수집",
      "sourceUrl": "https://tftlabs.gg",
      "updatedAt": "2026-12-22 18:20 KST"
    },
    {
      "id": "ch3",
      "title": "거물의 갑옷 + 황금 수집가 연승 돈복사",
      "badge": "초반 빌드업",
      "powerScore": 89,
      "riskLabel": "안정형 꿀덱",
      "patch": "19.2b",
      "required": "유물 [거물의 갑옷] 또는 [황금 수집가]",
      "whyStrong": "실전 전투력도 강력하면서 매 라운드 골드를 추가로 뽑아내, 4-5 전에 남들보다 훨씬 빠르게 9렙 펜타킬 모데카이저 밸류 덱으로 전환합니다.",
      "steps": [
        "2-1 증강에서 유물 선택지 확보 → 골드 수급 유물이 뜨면 즉시 픽",
        "3라운드 내내 강한 앞라인 유지하며 골드 이자 50+ 유지",
        "남들이 8렙 리롤할 때 9렙 먼저 올라가 모데카이저 + 멜 독점"
      ],
      "source": "r/CompetitiveTFT 트렌드",
      "sourceUrl": "https://www.reddit.com/r/CompetitiveTFT/",
      "updatedAt": "2026-12-22 17:10 KST"
    },
    {
      "id": "ch4",
      "title": "저격수의 집중 애쉬/카이사 원거리 안전 폭딜",
      "badge": "숨은 1티어",
      "powerScore": 86,
      "riskLabel": "빈집 추천",
      "patch": "19.2b",
      "required": "유물 [저격수의 집중] + 최후의 속삭임",
      "whyStrong": "공격 사거리 +1 증가 덕분에 근접 브루저나 광역기에 전혀 닿지 않는 구석에서 거리 비례 추가 피해로 앞라인부터 안전하게 녹입니다.",
      "steps": [
        "애쉬/룰루 리롤 또는 일비트 드레이븐&카이사 덱에서 활용",
        "카이사/애쉬를 4열 맨 구석에 고정하고 탱커를 중앙 전열에 집중 배치",
        "상대 암살/키아나 각만 반대로 피해주면 순방 확률 수직 상승"
      ],
      "source": "롤체지지 상위 랭커 리포트",
      "sourceUrl": "https://lolchess.gg/meta",
      "updatedAt": "2026-12-22 16:50 KST"
    }
  ],
  "friends": null,
  "exportedAt": "2026-12-23T08:20:20.302Z"
};
