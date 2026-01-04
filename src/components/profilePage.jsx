import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  getProfileRequest,
  getUserContracts,
  // getSignedContracts,
  // getUnsignedContracts,
  // getDrafts,
  deleteContract,
} from "../api/apiRequests";

export default function ProfilePage() {
  const navigate = useNavigate();

  const [userProfile, setUserProfile] = useState({
    fullName: "",
    email: "",
    phone: "",
    userType: "",
    joinDate: "",
  });

  const [contracts, setContracts] = useState({
    signed: [], // العقود الموقعة
    unsigned: [], // العقود غير الموقعة (pending)
    drafts: [], // المسودات
  });

  const [loading, setLoading] = useState({
    profile: true,
    contracts: true,
  });

  const [activeTab, setActiveTab] = useState("signed");

  useEffect(() => {
    loadAllData();
  }, []);

  // تحميل كافة البيانات من السيرفر
  const loadAllData = async () => {
    setLoading({ profile: true, contracts: true });

    try {
      await Promise.all([
        loadUserProfileFromServer(),
        loadAllContractsFromServer(),
      ]);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading({ profile: false, contracts: false });
    }
  };

  // جلب الملف الشخصي من السيرفر
  const loadUserProfileFromServer = async () => {
    try {
      const response = await getProfileRequest();
      if (response.success) {
        const profileData = response.data;

        const userTypeMap = {
          client: "مواطن",
          lawyer: "محامي",
          employee: "موظف",
          admin: "مدير النظام",
          user: "مستخدم",
        };

        setUserProfile({
          fullName: profileData.full_name || profileData.fullName || "مستخدم",
          email: profileData.email || "بريد غير محدد",
          phone: profileData.phone || "غير مضاف",
          userType:
            userTypeMap[profileData.user_type] ||
            profileData.user_type ||
            "مستخدم",
          joinDate: formatJoinDate(
            profileData.created_at || profileData.joinDate
          ),
        });
      }
    } catch (error) {
      console.error("Error loading profile:", error);
    }
  };

  // جلب جميع العقود من السيرفر
  const loadAllContractsFromServer = async () => {
    try {
      // الخيار 1: جلب جميع العقود دفعة واحدة (توصية)
      const allContractsResponse = await getUserContracts();

      if (allContractsResponse.success) {
        const allContracts = allContractsResponse.data;

        // تصنيف العقود حسب الحالة بناءً على API الخاص بك
        const signedContracts = allContracts.filter(
          (contract) => contract.status === "signed" || contract.signed === true
        );

        const unsignedContracts = allContracts.filter(
          (contract) =>
            contract.status === "pending" || contract.status === "unsigned"
        );

        const draftContracts = allContracts.filter(
          (contract) =>
            contract.status === "draft" || contract.is_draft === true
        );

        setContracts({
          signed: signedContracts,
          unsigned: unsignedContracts,
          drafts: draftContracts,
        });
      } else {
        console.error("Failed to load contracts:", allContractsResponse.error);
      }
    } catch (error) {
      console.error("Error loading contracts:", error);
    }
  };

  // تنسيق تاريخ الانضمام
  const formatJoinDate = (dateString) => {
    if (!dateString) return "غير محدد";

    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("ar-EG", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return dateString;
    }
  };

  // حذف مسودة من السيرفر
  const handleDeleteDraft = async (draftId) => {
    if (window.confirm("هل أنت متأكد من حذف هذه المسودة؟")) {
      try {
        const response = await deleteContract(draftId);

        if (response.success) {
          // تحديث القائمة بعد الحذف
          setContracts((prev) => ({
            ...prev,
            drafts: prev.drafts.filter((draft) => draft.id !== draftId),
          }));

          alert("تم حذف المسودة بنجاح");
        } else {
          alert(`فشل في حذف المسودة: ${response.error}`);
        }
      } catch (error) {
        console.error("Error deleting draft:", error);
        alert("فشل في حذف المسودة");
      }
    }
  };

  // استمرار في توقيع العقد
  const handleContinueSign = (contract) => {
    navigate("/checkout", {
      state: {
        contract: {
          id: contract.id,
          title: contract.title || contract.contract_title,
          value: contract.value || contract.contract_value || 0,
          currency: contract.currency || "SYP",
          clausesCount:
            contract.clauses?.length || contract.contract_clauses?.length || 0,
          firstParty:
            contract.first_party_name || contract.firstParty || "غير محدد",
          secondParty:
            contract.second_party_name || contract.secondParty || "غير محدد",
          fullContractData: contract,
        },
      },
    });
  };

  // عرض العقد
  const handleViewContract = (contract) => {
    navigate("/contract-view", {
      state: {
        contract: {
          id: contract.id,
          title: contract.title || contract.contract_title,
          type: contract.type || contract.contract_type,
          status: contract.status,
          createdAt: contract.created_at,
          signedAt: contract.signed_at,
          firstParty: contract.first_party_name || contract.firstParty,
          secondParty: contract.second_party_name || contract.secondParty,
          value: contract.value || contract.contract_value,
          currency: contract.currency,
          clauses: contract.clauses || contract.contract_clauses,
          terms: contract.terms || contract.contract_terms,
        },
      },
    });
  };

  // تعديل المسودة
  const handleEditDraft = (draft) => {
    navigate("/createContract", {
      state: {
        template: {
          id: draft.id,
          title: draft.title,
          contractType: draft.type || draft.contract_type,
          firstParty: draft.first_party_name || draft.firstParty,
          secondParty: draft.second_party_name || draft.secondParty,
          value: draft.value || draft.contract_value,
          currency: draft.currency,
          clauses: draft.clauses || draft.contract_clauses || [],
          terms: draft.terms || draft.contract_terms || "",
          isDraft: true,
          draftId: draft.id,
        },
        isEditing: true,
      },
    });
  };

  // إعادة تحميل البيانات
  const handleRefresh = () => {
    loadAllData();
  };

  if (loading.profile || loading.contracts) {
    return (
      <div className="profile-container">
        <div className="loading">
          <i className="fas fa-spinner fa-spin"></i>
          <p>جاري تحميل البيانات...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      {/* رأس الصفحة */}
      <div className="profile-header">
        <h1>
          <i className="fas fa-user-circle"></i> الملف الشخصي
        </h1>
        <p>إدارة معلومات حسابك وعقودك</p>
        <button
          className="btn btn--sm btn--secondary"
          onClick={handleRefresh}
          style={{ marginTop: "10px" }}
        >
          <i className="fas fa-sync-alt"></i> تحديث البيانات
        </button>
      </div>

      {/* إحصائيات سريعة */}
      <div className="profile-stats">
        <div className="stat-card">
          <div className="stat-icon">
            <i className="fas fa-file-contract"></i>
          </div>
          <div className="stat-content">
            <h3>
              {contracts.signed.length +
                contracts.unsigned.length +
                contracts.drafts.length}
            </h3>
            <p>إجمالي العقود</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <i className="fas fa-check-circle"></i>
          </div>
          <div className="stat-content">
            <h3>{contracts.signed.length}</h3>
            <p>عقود موقعة</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <i className="fas fa-clock"></i>
          </div>
          <div className="stat-content">
            <h3>{contracts.unsigned.length}</h3>
            <p>قيد الانتظار</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <i className="fas fa-edit"></i>
          </div>
          <div className="stat-content">
            <h3>{contracts.drafts.length}</h3>
            <p>مسودات نشطة</p>
          </div>
        </div>
      </div>

      <div className="profile-tabs">
        <button
          className={`tab-btn ${activeTab === "profile" ? "active" : ""}`}
          onClick={() => setActiveTab("profile")}
        >
          <i className="fas fa-user"></i> المعلومات الشخصية
        </button>

        <button
          className={`tab-btn ${activeTab === "signed" ? "active" : ""}`}
          onClick={() => setActiveTab("signed")}
        >
          <i className="fas fa-check-circle"></i> العقود الموقعة (
          {contracts.signed.length})
        </button>

        <button
          className={`tab-btn ${activeTab === "unsigned" ? "active" : ""}`}
          onClick={() => setActiveTab("unsigned")}
        >
          <i className="fas fa-clock"></i> قيد الانتظار (
          {contracts.unsigned.length})
        </button>

        <button
          className={`tab-btn ${activeTab === "drafts" ? "active" : ""}`}
          onClick={() => setActiveTab("drafts")}
        >
          <i className="fas fa-file-alt"></i> المسودات (
          {contracts.drafts.length})
        </button>
      </div>

      <div className="profile-content">
        {activeTab === "profile" && (
          <div className="profile-info-section">
            <div className="profile-card">
              <div className="profile-avatar">
                {userProfile.fullName.charAt(0).toUpperCase()}
              </div>

              <div className="profile-details">
                <h2>{userProfile.fullName}</h2>
                <div className="user-type-badge">{userProfile.userType}</div>

                <div className="info-grid">
                  <div className="info-item">
                    <i className="fas fa-envelope"></i>
                    <div>
                      <label>البريد الإلكتروني</label>
                      <p>{userProfile.email}</p>
                    </div>
                  </div>

                  <div className="info-item">
                    <i className="fas fa-phone"></i>
                    <div>
                      <label>رقم الهاتف</label>
                      <p>{userProfile.phone}</p>
                    </div>
                  </div>

                  <div className="info-item">
                    <i className="fas fa-calendar-alt"></i>
                    <div>
                      <label>تاريخ الانضمام</label>
                      <p>{userProfile.joinDate}</p>
                    </div>
                  </div>
                </div>

                <div className="profile-actions">
                  <button
                    className="btn btn--secondary"
                    onClick={() => navigate("/edit-profile")}
                  >
                    <i className="fas fa-edit"></i> تعديل المعلومات
                  </button>

                  <button
                    className="btn btn--primary"
                    onClick={() => navigate("/createContract")}
                  >
                    <i className="fas fa-plus"></i> إنشاء عقد جديد
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "signed" && (
          <ContractsSection
            contracts={contracts.signed}
            type="signed"
            onView={handleViewContract}
            emptyMessage="لا توجد عقود موقعة بعد"
            onCreateNew={() => navigate("/createContract")}
          />
        )}

        {activeTab === "unsigned" && (
          <ContractsSection
            contracts={contracts.unsigned}
            type="unsigned"
            onView={handleViewContract}
            onContinueSign={handleContinueSign}
            emptyMessage="لا توجد عقود قيد الانتظار"
          />
        )}

        {activeTab === "drafts" && (
          <ContractsSection
            contracts={contracts.drafts}
            type="drafts"
            onEdit={handleEditDraft}
            onDelete={handleDeleteDraft}
            emptyMessage="لا توجد مسودات"
            onCreateNew={() => navigate("/createContract")}
          />
        )}
      </div>
    </div>
  );
}

// مكون فرعي لعرض العقود
function ContractsSection({
  contracts,
  type,
  onView,
  onContinueSign,
  onEdit,
  onDelete,
  emptyMessage,
  onCreateNew,
}) {
  const getStatusBadge = () => {
    switch (type) {
      case "signed":
        return (
          <span className="status-badge signed">
            <i className="fas fa-check"></i> موقع
          </span>
        );
      case "unsigned":
        return (
          <span className="status-badge pending">
            <i className="fas fa-clock"></i> في انتظار التوقيع
          </span>
        );
      case "drafts":
        return (
          <span className="status-badge draft">
            <i className="fas fa-edit"></i> مسودة
          </span>
        );
      default:
        return null;
    }
  };

  const getContractValue = (contract) => {
    return contract.value || contract.contract_value || 0;
  };

  const getCurrency = (contract) => {
    return contract.currency || "SYP";
  };

  const getContractTitle = (contract) => {
    return contract.title || contract.contract_title || "عقد بدون عنوان";
  };

  const getFirstParty = (contract) => {
    return contract.first_party_name || contract.firstParty || "غير محدد";
  };

  const getSecondParty = (contract) => {
    return contract.second_party_name || contract.secondParty || "غير محدد";
  };

  if (contracts.length === 0) {
    return (
      <div className="contracts-section">
        <div className="empty-state">
          <i
            className={`fas ${
              type === "signed"
                ? "fa-file-signature"
                : type === "unsigned"
                ? "fa-clock"
                : "fa-file-alt"
            }`}
          ></i>
          <h3>{emptyMessage}</h3>
          <p>ابدأ بإنشاء عقدك الأول!</p>
          {onCreateNew && (
            <button className="btn btn--primary" onClick={onCreateNew}>
              إنشاء عقد جديد
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="contracts-section">
      <div className="contracts-grid">
        {contracts.map((contract) => (
          <div className={`contract-card ${type}`} key={contract.id}>
            <div className="contract-header">
              <h3>{getContractTitle(contract)}</h3>
              {getStatusBadge()}
            </div>

            <div className="contract-details">
              <p>
                <i className="fas fa-user"></i> {getFirstParty(contract)}
              </p>
              <p>
                <i className="fas fa-user-friends"></i>{" "}
                {getSecondParty(contract)}
              </p>
              <p>
                <i className="fas fa-coins"></i> {getContractValue(contract)}{" "}
                {getCurrency(contract)}
              </p>
              {contract.created_at && (
                <p>
                  <i className="fas fa-calendar"></i>{" "}
                  {formatDate(contract.created_at)}
                </p>
              )}
            </div>

            <div className="contract-actions">
              {onView && (
                <button
                  className="btn btn--sm btn--secondary"
                  onClick={() => onView(contract)}
                >
                  <i className="fas fa-eye"></i> عرض
                </button>
              )}

              {type === "unsigned" && onContinueSign && (
                <button
                  className="btn btn--sm btn--primary"
                  onClick={() => onContinueSign(contract)}
                >
                  <i className="fas fa-signature"></i> إكمال التوقيع
                </button>
              )}

              {type === "drafts" && onEdit && (
                <button
                  className="btn btn--sm btn--secondary"
                  onClick={() => onEdit(contract)}
                >
                  <i className="fas fa-edit"></i> تعديل
                </button>
              )}

              {type === "drafts" && onDelete && (
                <button
                  className="btn btn--sm btn--danger"
                  onClick={() => onDelete(contract.id)}
                >
                  <i className="fas fa-trash"></i> حذف
                </button>
              )}

              {type === "signed" && (
                <button
                  className="btn btn--sm btn--primary"
                  onClick={() =>
                    window.open(`/contracts/${contract.id}/download/`, "_blank")
                  }
                >
                  <i className="fas fa-download"></i> تحميل
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// دالة مساعدة لتنسيق التاريخ
function formatDate(dateString) {
  if (!dateString) return "غير محدد";

  try {
    const date = new Date(dateString);
    return date.toLocaleDateString("ar-EG", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return dateString;
  }
}
