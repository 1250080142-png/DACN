import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Layout,
  Typography,
  Button,
  Card,
  Row,
  Col,
  Space,
  Tag,
  Spin,
  Alert,
  Tooltip,
  message,
  Divider,
} from "antd";
import {
  ArrowLeftOutlined,
  EnvironmentOutlined,
  CompassOutlined,
  PhoneOutlined,
  AimOutlined,
  CarOutlined,
  GlobalOutlined,
  ReloadOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";
import { useNavigate, useSearchParams } from "react-router-dom";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import axiosClient from "../api/axiosClient";
import "../styles/chinhanh.css";

const { Header, Content } = Layout;
const { Title, Paragraph, Text } = Typography;

// Dữ liệu chi nhánh mặc định dự phòng khi chưa có API hoặc API rỗng
const DEFAULT_BRANCHES = [
  {
    id: 1,
    ten_chi_nhanh: "Bookstore TP. Hồ Chí Minh",
    dia_chi: "140 Lê Trọng Tấn, P. Tây Thạnh, Q. Tân Phú, TP.HCM",
    so_dien_thoai: "0901 234 567",
    vi_do: 10.806689,
    kinh_do: 106.628564,
  },
  {
    id: 2,
    ten_chi_nhanh: "Bookstore Chi nhánh Quận 1",
    dia_chi: "Số 40 Nguyễn Huệ, P. Bến Nghé, Quận 1, TP.HCM",
    so_dien_thoai: "028 3822 5544",
    vi_do: 10.774432,
    kinh_do: 106.703215,
  },
];

// Hàm tính khoảng cách đường chim bay (Haversine formula) theo km
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Bán kính trái đất (km)
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return (R * c).toFixed(1);
};

const ChiNhanh = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const branchIdParam = searchParams.get("branchId");

  const [branches, setBranches] = useState(DEFAULT_BRANCHES);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [locating, setLocating] = useState(false);
  const [routing, setRouting] = useState(false);
  const [routeInfo, setRouteInfo] = useState(null);

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const userMarkerRef = useRef(null);
  const branchMarkersRef = useRef([]);
  const routePolylineRef = useRef(null);

  // 1. Tải danh sách chi nhánh từ Backend API
  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const res = await axiosClient.get("chi-nhanh/");
        const data = res.data.results || res.data;
        if (Array.isArray(data) && data.length > 0) {
          setBranches(data);
          if (branchIdParam) {
            const target = data.find((b) => Number(b.id) === Number(branchIdParam));
            if (target) {
              setSelectedBranch(target);
            }
          }
        }
      } catch (err) {
        console.warn("Không tải được chi nhánh từ API, sử dụng dữ liệu mặc định", err);
      }
    };
    fetchBranches();
  }, [branchIdParam]);

  // Tự động vẽ lộ trình nếu có branchId từ URL và đã có userLocation
  useEffect(() => {
    if (branchIdParam && branches.length > 0) {
      const target = branches.find((b) => Number(b.id) === Number(branchIdParam));
      if (target) {
        setSelectedBranch(target);
      }
    }
  }, [branchIdParam, branches]);

  // 2. Tự động lấy vị trí khách hàng qua GPS khi tải trang
  const getCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      message.warning("Trình duyệt không hỗ trợ Geolocation GPS.");
      // Mặc định vị trí TP.HCM nếu không hỗ trợ GPS
      setUserLocation({ lat: 10.8231, lng: 106.6297, isDefault: true });
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          isDefault: false,
        };
        setUserLocation(coords);
        setLocating(false);
        message.success("Đã xác định vị trí hiện tại của bạn!");
      },
      (err) => {
        console.warn("Lỗi GPS hoặc người dùng từ chối:", err.message);
        // Vị trí mặc định (TP.HCM gần chi nhánh 140 Lê Trọng Tấn)
        setUserLocation({ lat: 10.8123, lng: 106.6456, isDefault: true });
        setLocating(false);
        message.info(
          "Không thể lấy GPS chính xác. Đã đặt vị trí mẫu hoặc bạn có thể click lên bản đồ để chọn vị trí của mình."
        );
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  }, []);

  useEffect(() => {
    getCurrentLocation();
  }, [getCurrentLocation]);

  // 3. Khởi tạo Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      // Tọa độ khởi tạo: Trung tâm TP.HCM bao quát 2 chi nhánh Tân Phú và Quận 1
      const initialCenter = [10.7905, 106.6658];
      const map = L.map(mapContainerRef.current, {
        center: initialCenter,
        zoom: 12,
        zoomControl: true,
      });

      // Layer OpenStreetMap
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map);

      // Cho phép người dùng click lên bản đồ để thay đổi vị trí của họ
      map.on("click", (e) => {
        const newCoords = {
          lat: e.latlng.lat,
          lng: e.latlng.lng,
          isDefault: false,
        };
        setUserLocation(newCoords);
        message.info("Đã cập nhật vị trí của bạn theo điểm vừa click!");
      });

      mapInstanceRef.current = map;
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // 4. Cập nhật Marker vị trí khách hàng khi userLocation thay đổi
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !userLocation) return;

    // Icon Marker cho người dùng (màu xanh dương với hiệu ứng nhấp nháy)
    const userIcon = L.divIcon({
      className: "custom-user-marker",
      html: `<span>📍</span>`,
      iconSize: [36, 36],
      iconAnchor: [18, 18],
    });

    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng([userLocation.lat, userLocation.lng]);
    } else {
      userMarkerRef.current = L.marker([userLocation.lat, userLocation.lng], {
        icon: userIcon,
        zIndexOffset: 1000,
      })
        .addTo(map)
        .bindPopup(
          `<b>📍 Vị trí của bạn</b><br/><small>${
            userLocation.isDefault ? "(Vị trí mẫu - click bản đồ để đổi)" : "(Vị trí GPS)"
          }</small>`
        );
    }
  }, [userLocation]);

  // 5. Cập nhật Marker các chi nhánh
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Xóa markers chi nhánh cũ
    branchMarkersRef.current.forEach((m) => m.remove());
    branchMarkersRef.current = [];

    // Tạo markers cho từng chi nhánh
    branches.forEach((b) => {
      const isSelected = selectedBranch?.id === b.id;
      const storeIcon = L.divIcon({
        className: `custom-store-marker ${isSelected ? "active" : ""}`,
        html: `<span>🏬</span>`,
        iconSize: [34, 34],
        iconAnchor: [17, 17],
      });

      const marker = L.marker([b.vi_do, b.kinh_do], { icon: storeIcon })
        .addTo(map)
        .bindPopup(
          `<div class="chinhanh-popup">
            <b class="chinhanh-popup-title">🏬 ${b.ten_chi_nhanh}</b><br/>
            <span>📍 ${b.dia_chi}</span><br/>
            <span>📞 Hotline: <b>${b.so_dien_thoai || "Chưa cập nhật"}</b></span><br/>
            <button id="popup-btn-${b.id}" class="chinhanh-popup-btn">
              Chỉ đường đến đây
            </button>
          </div>`
        );

      marker.on("popupopen", () => {
        const btn = document.getElementById(`popup-btn-${b.id}`);
        if (btn) {
          btn.onclick = () => handleSelectBranch(b);
        }
      });

      marker.on("click", () => {
        handleSelectBranch(b);
      });

      branchMarkersRef.current.push(marker);
    });
  }, [branches, selectedBranch]);

  // 6. Xử lý Chỉ đường (Chỉ đường từ vị trí khách hàng -> Chi nhánh)
  const drawRoute = useCallback(
    async (branch, userLoc) => {
      const map = mapInstanceRef.current;
      if (!map || !branch || !userLoc) return;

      setRouting(true);
      setRouteInfo(null);

      // Xóa đường cũ nếu có
      if (routePolylineRef.current) {
        routePolylineRef.current.remove();
        routePolylineRef.current = null;
      }

      try {
        // Gọi dịch vụ định tuyến OSRM miễn phí (Open Source Routing Machine)
        const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${userLoc.lng},${userLoc.lat};${branch.kinh_do},${branch.vi_do}?overview=full&geometries=geojson`;
        const res = await fetch(osrmUrl);
        const data = await res.json();

        if (data.code === "Ok" && data.routes && data.routes.length > 0) {
          const route = data.routes[0];
          // Chuyển đổi coordinates [lng, lat] từ GeoJSON sang [lat, lng] của Leaflet
          const coords = route.geometry.coordinates.map((c) => [c[1], c[0]]);

          const polyline = L.polyline(coords, {
            color: "#1890ff",
            weight: 6,
            opacity: 0.85,
            lineJoin: "round",
          }).addTo(map);

          routePolylineRef.current = polyline;

          const distanceKm = (route.distance / 1000).toFixed(1);
          const durationMinutes = Math.round(route.duration / 60);

          setRouteInfo({
            distanceKm,
            durationMinutes,
            branchName: branch.ten_chi_nhanh,
          });

          // Thu phóng bản đồ bao trọn cả vị trí người dùng và chi nhánh
          map.fitBounds(polyline.getBounds(), { padding: [50, 50] });
        } else {
          throw new Error("Không tìm thấy lộ trình qua OSRM");
        }
      } catch (error) {
        console.warn("Dùng fallback đường thẳng do OSRM không phản hồi:", error);
        // Fallback: Vẽ đường thẳng nét đứt và tính khoảng cách Haversine
        const fallbackCoords = [
          [userLoc.lat, userLoc.lng],
          [branch.vi_do, branch.kinh_do],
        ];
        const polyline = L.polyline(fallbackCoords, {
          color: "#fa8c16",
          weight: 4,
          dashArray: "8, 8",
          opacity: 0.8,
        }).addTo(map);
        routePolylineRef.current = polyline;

        const distanceKm = calculateDistance(
          userLoc.lat,
          userLoc.lng,
          branch.vi_do,
          branch.kinh_do
        );
        // Ước lượng 40km/h
        const durationMinutes = Math.round((distanceKm / 40) * 60) || 5;

        setRouteInfo({
          distanceKm,
          durationMinutes,
          branchName: branch.ten_chi_nhanh,
          isEstimate: true,
        });

        map.fitBounds(polyline.getBounds(), { padding: [50, 50] });
      } finally {
        setRouting(false);
      }
    },
    []
  );

  // Khi người dùng bấm chọn một chi nhánh
  const handleSelectBranch = (branch) => {
    setSelectedBranch(branch);

    if (!userLocation) {
      message.info("Vui lòng đợi hoặc bật GPS để chỉ đường.");
      // Tự động zoom đến chi nhánh
      if (mapInstanceRef.current) {
        mapInstanceRef.current.setView([branch.vi_do, branch.kinh_do], 15);
      }
      return;
    }

    drawRoute(branch, userLocation);
  };

  // Mở ứng dụng Google Maps chính thức
  const openGoogleMapsDirection = () => {
    if (!selectedBranch) return;
    const origin = userLocation
      ? `${userLocation.lat},${userLocation.lng}`
      : "";
    const destination = `${selectedBranch.vi_do},${selectedBranch.kinh_do}`;
    const url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&travelmode=driving`;
    window.open(url, "_blank");
  };

  return (
    <Layout className="chinhanh-layout">
      {/* HEADER */}
      <Header className="chinhanh-header">
        <div className="chinhanh-header-left">
          <Button
            ghost
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate("/")}
          >
            Trang chủ
          </Button>
          <span className="chinhanh-header-title">
            Hệ thống Chi nhánh & Chỉ đường
          </span>
        </div>

        <Space>
          <Button
            type="primary"
            icon={<AimOutlined />}
            loading={locating}
            onClick={getCurrentLocation}
          >
            Lấy vị trí của tôi (GPS)
          </Button>
        </Space>
      </Header>

      {/* CONTENT */}
      <Content className="chinhanh-container">
        <div className="chinhanh-page-intro">
          <Title level={2} className="chinhanh-page-title">
            <EnvironmentOutlined className="chinhanh-icon-blue" /> Hệ Thống Chi
            Nhánh & Chỉ Đường Tận Nơi
          </Title>
          <Text type="secondary">
            Bấm vào bất kỳ chi nhánh nào để xem chỉ đường trực tiếp từ vị trí
            của bạn đến cửa hàng. Bạn cũng có thể click lên bản đồ để thay đổi vị trí xuất phát.
          </Text>
        </div>

        <Row gutter={[24, 24]}>
          {/* CỘT TRÁI: DANH SÁCH CHI NHÁNH & THÔNG TIN CHỈ ĐƯỜNG */}
          <Col xs={24} lg={9}>
            {/* HỘP THÔNG TIN CHỈ ĐƯỜNG NẾU ĐÃ CHỌN CHI NHÁNH */}
            {selectedBranch && (
              <Card className="chinhanh-route-info">
                <div className="chinhanh-route-header">
                  <Text strong className="chinhanh-route-title">
                    <CompassOutlined /> Chỉ đường đến: {selectedBranch.ten_chi_nhanh}
                  </Text>
                  <Tag color="green">Đang chỉ đường</Tag>
                </div>

                {routing ? (
                  <div className="chinhanh-route-loading">
                    <Spin tip="Đang vẽ đường đi tối ưu..." />
                  </div>
                ) : (
                  routeInfo && (
                    <div className="chinhanh-route-body">
                      <Row gutter={16} className="chinhanh-route-metrics">
                        <Col span={12}>
                          <div className="chinhanh-metric-box">
                            <Text type="secondary" className="chinhanh-metric-label">
                              Khoảng cách
                            </Text>
                            <div className="chinhanh-metric-val distance">
                              {routeInfo.distanceKm} km
                            </div>
                          </div>
                        </Col>
                        <Col span={12}>
                          <div className="chinhanh-metric-box">
                            <Text type="secondary" className="chinhanh-metric-label">
                              Thời gian ước tính
                            </Text>
                            <div className="chinhanh-metric-val duration">
                              ~{routeInfo.durationMinutes} phút
                            </div>
                          </div>
                        </Col>
                      </Row>

                      <Space orientation="vertical" className="chinhanh-full-width">
                        <Button
                          type="primary"
                          block
                          size="large"
                          icon={<GlobalOutlined />}
                          onClick={openGoogleMapsDirection}
                          className="chinhanh-gmaps-btn"
                        >
                          Mở chỉ đường trên Google Maps
                        </Button>
                      </Space>
                    </div>
                  )
                )}
              </Card>
            )}

            {/* DANH SÁCH CHI NHÁNH */}
            <Title level={4} className="chinhanh-list-heading">
              Danh sách cửa hàng ({branches.length})
            </Title>

            <div className="chinhanh-branch-scroll">
              {branches.map((b) => {
                const isSelected = selectedBranch?.id === b.id;
                const distance = userLocation
                  ? calculateDistance(
                      userLocation.lat,
                      userLocation.lng,
                      b.vi_do,
                      b.kinh_do
                    )
                  : null;

                return (
                  <Card
                    key={b.id}
                    className={`chinhanh-card ${isSelected ? "chinhanh-card-active" : ""}`}
                    onClick={() => handleSelectBranch(b)}
                  >
                    <div className="chinhanh-card-top">
                      <Text strong className="chinhanh-card-name">
                        🏬 {b.ten_chi_nhanh}
                      </Text>
                      {distance && (
                        <Tag color={isSelected ? "blue" : "default"}>
                          {distance} km
                        </Tag>
                      )}
                    </div>

                    <Paragraph className="chinhanh-card-addr">
                      <EnvironmentOutlined className="chinhanh-icon-red" /> {b.dia_chi}
                    </Paragraph>

                    <Paragraph className="chinhanh-card-phone">
                      <PhoneOutlined className="chinhanh-icon-green" /> Hotline:{" "}
                      <b>{b.so_dien_thoai || "Đang cập nhật"}</b>
                    </Paragraph>

                    <Space orientation="horizontal" className="chinhanh-card-actions">
                      <Button
                        type={isSelected ? "primary" : "default"}
                        size="small"
                        icon={<CompassOutlined />}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectBranch(b);
                        }}
                      >
                        {isSelected ? "Đang chỉ đường" : "Chỉ đường đến đây"}
                      </Button>
                    </Space>
                  </Card>
                );
              })}
            </div>
          </Col>

          {/* CỘT PHẢI: BẢN ĐỒ TƯƠNG TÁC */}
          <Col xs={24} lg={15}>
            <div className="chinhanh-map-wrapper">
              <div className="chinhanh-map-toolbar">
                <Space>
                  <Tag color="blue">📍 Vị trí của bạn</Tag>
                  <Tag color="red">🏬 Chi nhánh Bookstore</Tag>
                  <Tag color="cyan">🛣️ Lộ trình di chuyển</Tag>
                </Space>
                <Text type="secondary" className="chinhanh-map-hint">
                  💡 Click chuột lên bản đồ để thay đổi vị trí xuất phát
                </Text>
              </div>

              {/* KHUNG HIỂN THỊ MAP LEAFLET */}
              <div ref={mapContainerRef} className="chinhanh-map" />
            </div>
          </Col>
        </Row>
      </Content>
    </Layout>
  );
};

export default ChiNhanh;
