const express = require('express');
const axios = require('axios');
const router = express.Router();

// TourAPI Base URL
const TOUR_API_BASE_URL = 'https://apis.data.go.kr/B551011/KorService2';

// 공통 파라미터 생성 함수
const getCommonParams = () => {
  return {
    serviceKey: process.env.TOUR_API_KEY,
    MobileOS: 'ETC',
    MobileApp: 'TourismExplorer',
    _type: 'json'
  };
};

// 에러 핸들러 함수
const handleApiError = (error, res) => {
  console.error('TourAPI Error:', error.message);

  if (error.response) {
    // TourAPI에서 에러 응답을 받은 경우
    return res.status(error.response.status).json({
      success: false,
      message: 'TourAPI request failed',
      error: error.response.data
    });
  } else if (error.request) {
    // 요청은 보냈지만 응답을 받지 못한 경우
    return res.status(503).json({
      success: false,
      message: 'No response from TourAPI'
    });
  } else {
    // 요청 설정 중 에러가 발생한 경우
    return res.status(500).json({
      success: false,
      message: 'Error setting up request',
      error: error.message
    });
  }
};

/**
 * @route   GET /api/location-based
 * @desc    위치 기반 관광정보 조회
 * @query   mapX, mapY, radius, contentTypeId, numOfRows, pageNo
 */
router.get('/location-based', async (req, res) => {
  try {
    const {
      mapX,
      mapY,
      radius = 5000,
      contentTypeId,
      numOfRows = 20,
      pageNo = 1
    } = req.query;

    // 필수 파라미터 검증
    if (!mapX || !mapY) {
      return res.status(400).json({
        success: false,
        message: 'mapX and mapY are required'
      });
    }

    // TourAPI 요청 파라미터 구성
    const params = {
      ...getCommonParams(),
      mapX,
      mapY,
      radius,
      numOfRows,
      pageNo,
      arrange: 'E' // E: 거리순
    };

    // contentTypeId가 있으면 추가
    if (contentTypeId) {
      params.contentTypeId = contentTypeId;
    }

    console.log('Location-based request params:', params);

    // TourAPI 호출
    const response = await axios.get(`${TOUR_API_BASE_URL}/locationBasedList2`, {
      params,
      timeout: 10000
    });

    // 디버깅: 전체 응답 로그
    console.log('TourAPI Response Status:', response.status);
    console.log('TourAPI Response Data:', JSON.stringify(response.data, null, 2));

    // 응답 데이터 파싱
    const body = response.data.response?.body;

    if (!body) {
      console.error('Invalid response structure. Full response:', JSON.stringify(response.data, null, 2));
      return res.status(500).json({
        success: false,
        message: 'Invalid response structure from TourAPI',
        debug: response.data
      });
    }

    // 성공 응답
    res.json({
      success: true,
      data: {
        items: body.items?.item || [],
        totalCount: body.totalCount || 0,
        numOfRows: body.numOfRows || numOfRows,
        pageNo: body.pageNo || pageNo
      }
    });

  } catch (error) {
    handleApiError(error, res);
  }
});

/**
 * @route   GET /api/area-based
 * @desc    지역 기반 관광정보 조회
 * @query   areaCode, sigunguCode, contentTypeId, numOfRows, pageNo
 */
router.get('/area-based', async (req, res) => {
  try {
    const {
      areaCode,
      sigunguCode,
      contentTypeId,
      numOfRows = 20,
      pageNo = 1
    } = req.query;

    // TourAPI 요청 파라미터 구성
    const params = {
      ...getCommonParams(),
      numOfRows,
      pageNo,
      arrange: 'A' // A: 제목순
    };

    // 선택적 파라미터 추가
    if (areaCode) params.areaCode = areaCode;
    if (sigunguCode) params.sigunguCode = sigunguCode;
    if (contentTypeId) params.contentTypeId = contentTypeId;

    console.log('Area-based request params:', params);

    // TourAPI 호출
    const response = await axios.get(`${TOUR_API_BASE_URL}/areaBasedList2`, {
      params,
      timeout: 10000
    });

    // 디버깅: 전체 응답 로그
    console.log('TourAPI Response Status:', response.status);
    console.log('TourAPI Response Data:', JSON.stringify(response.data, null, 2));

    // 응답 데이터 파싱
    const body = response.data.response?.body;

    if (!body) {
      console.error('Invalid response structure. Full response:', JSON.stringify(response.data, null, 2));
      return res.status(500).json({
        success: false,
        message: 'Invalid response structure from TourAPI',
        debug: response.data
      });
    }

    // 성공 응답
    res.json({
      success: true,
      data: {
        items: body.items?.item || [],
        totalCount: body.totalCount || 0,
        numOfRows: body.numOfRows || numOfRows,
        pageNo: body.pageNo || pageNo
      }
    });

  } catch (error) {
    handleApiError(error, res);
  }
});

/**
 * @route   GET /api/detail/:contentId
 * @desc    관광정보 상세 조회 (공통정보 + 소개정보 + 이미지)
 * @param   contentId
 * @query   contentTypeId
 */
router.get('/detail/:contentId', async (req, res) => {
  try {
    const { contentId } = req.params;
    const { contentTypeId } = req.query;

    if (!contentId) {
      return res.status(400).json({
        success: false,
        message: 'contentId is required'
      });
    }

    // 공통 파라미터
    const commonParams = {
      ...getCommonParams(),
      contentId,
      defaultYN: 'Y',
      firstImageYN: 'Y',
      areacodeYN: 'Y',
      addrinfoYN: 'Y',
      mapinfoYN: 'Y',
      overviewYN: 'Y'
    };

    console.log('Detail request for contentId:', contentId);

    // 병렬로 API 호출
    const promises = [
      // 1. 공통정보
      axios.get(`${TOUR_API_BASE_URL}/detailCommon2`, {
        params: commonParams,
        timeout: 10000
      }),
      // 2. 이미지정보
      axios.get(`${TOUR_API_BASE_URL}/detailImage2`, {
        params: {
          ...getCommonParams(),
          contentId,
          imageYN: 'Y'
        },
        timeout: 10000
      })
    ];

    // contentTypeId가 있으면 소개정보도 조회
    if (contentTypeId) {
      promises.push(
        axios.get(`${TOUR_API_BASE_URL}/detailIntro2`, {
          params: {
            ...getCommonParams(),
            contentId,
            contentTypeId
          },
          timeout: 10000
        })
      );
    }

    const responses = await Promise.all(promises);

    // 응답 데이터 파싱
    const commonData = responses[0].data.response?.body?.items?.item;
    const imageData = responses[1].data.response?.body?.items?.item;
    const introData = responses[2]?.data.response?.body?.items?.item;

    // 배열인 경우 첫 번째 요소 추출
    const common = Array.isArray(commonData) ? commonData[0] : commonData;
    const intro = Array.isArray(introData) ? introData[0] : introData;
    const images = Array.isArray(imageData) ? imageData : (imageData ? [imageData] : []);

    if (!common) {
      return res.status(404).json({
        success: false,
        message: 'Content not found'
      });
    }

    // 성공 응답
    res.json({
      success: true,
      data: {
        common,
        intro: intro || null,
        images
      }
    });

  } catch (error) {
    handleApiError(error, res);
  }
});

/**
 * @route   GET /api/area-codes
 * @desc    지역코드 조회
 * @query   areaCode (선택: 시/도 코드 - 시/군/구 조회용)
 */
router.get('/area-codes', async (req, res) => {
  try {
    const { areaCode } = req.query;

    const params = {
      ...getCommonParams(),
      numOfRows: 100,
      pageNo: 1
    };

    // areaCode가 있으면 시/군/구 조회
    if (areaCode) {
      params.areaCode = areaCode;
    }

    console.log('Area codes request params:', params);

    const response = await axios.get(`${TOUR_API_BASE_URL}/areaCode2`, {
      params,
      timeout: 10000
    });

    const body = response.data.response?.body;

    res.json({
      success: true,
      data: {
        items: body.items?.item || []
      }
    });

  } catch (error) {
    handleApiError(error, res);
  }
});

/**
 * @route   GET /api/category-codes
 * @desc    카테고리 코드 조회
 * @query   cat1, cat2 (선택: 대분류, 중분류)
 */
router.get('/category-codes', async (req, res) => {
  try {
    const { cat1, cat2 } = req.query;

    const params = {
      ...getCommonParams(),
      numOfRows: 100,
      pageNo: 1
    };

    if (cat1) params.cat1 = cat1;
    if (cat2) params.cat2 = cat2;

    console.log('Category codes request params:', params);

    const response = await axios.get(`${TOUR_API_BASE_URL}/categoryCode2`, {
      params,
      timeout: 10000
    });

    const body = response.data.response?.body;

    res.json({
      success: true,
      data: {
        items: body.items?.item || []
      }
    });

  } catch (error) {
    handleApiError(error, res);
  }
});

module.exports = router;
