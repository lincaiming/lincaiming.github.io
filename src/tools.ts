export function catalog(en: boolean) {
  const t = (z: string, e: string) => (en ? e : z);
  return [
    {
      name: t("摄像头 FOV", "Camera FOV"),
      desc: t(
        "水平、垂直与对角视场角",
        "Horizontal, vertical and diagonal angles",
      ),
      fields: [
        t("有效宽度 W", "Active width W") + " (mm)",
        t("有效高度 H", "Active height H") + " (mm)",
        t("焦距 f", "Focal length f") + " (mm)",
      ],
      defaults: [6.4, 4.8, 8],
      outputs: ["HFOV °", "VFOV °", "DFOV °"],
      formula: String.raw`A(s)=2\arctan\frac{s}{2f},\quad s=W,H,\sqrt{W^2+H^2}`,
      note: t(
        "中心主点、无畸变针孔模型，角度从弧度转为度。使用裁切后的感光面尺寸。近摄或鱼眼镜头需另行建模。",
        "Centered rectilinear pinhole with active sensor dimensions after cropping. Convert radians to degrees. Excludes macro and fisheye lenses.",
      ),
    },
    {
      name: t("焦距与物距", "Thin lens"),
      desc: t(
        "由薄透镜关系反算成像距离",
        "Solve conjugate distances and focal length",
      ),
      fields: [
        t("已知物距 u", "Object distance u"),
        t("已知焦距 f", "Focal length f"),
        t("反算物距用像距 v₀", "Image distance v₀ for inverse"),
        t("反算物距用焦距 f₀", "Focal length f₀ for inverse"),
      ].map((s) => s + " (mm)"),
      defaults: [120, 20, 24, 20],
      outputs: [
        t("像距 v", "Image v") + " (mm)",
        t("反算物距 u₀", "Object u₀") + " (mm)",
        t("由 u 和 v₀ 求焦距", "Focal length from u and v₀") + " (mm)",
        t("放大率 |v/u|", "Magnification |v/u|"),
      ],
      formula: String.raw`v=\frac{uf}{u-f},\quad u_0=\frac{v_0 f_0}{v_0-f_0},\quad f_{calc}=\frac{uv_0}{u+v_0}`,
      note: t(
        "近轴薄透镜实像，距离从主平面量起。前两项求像距和放大率，后两项独立求物距。要求 u > f，v₀ > f₀。",
        "Paraxial thin lens, real image. Measure from principal planes. First pair gives image distance and magnification. Second independently gives object distance. Require u > f and v₀ > f₀.",
      ),
    },
    {
      name: t("像素与尺寸", "Pixel scale"),
      desc: t(
        "在像素与物理长度之间换算",
        "Convert pixels and physical lengths",
      ),
      fields: [
        t("参考长度 L", "Reference L") + " (mm)",
        t("参考像素 N", "Reference N") + " (px)",
        t("待测像素 p", "Pixels p") + " (px)",
        t("待测长度 d", "Length d") + " (mm)",
      ],
      defaults: [500, 2000, 80, 10],
      outputs: [t("比例", "Scale") + " (mm/px)", "p → mm", "d → px"],
      formula: String.raw`k=L/N,\quad D=pk,\quad P=d/k`,
      note: t(
        "参考物与目标须共面、等深且比例一致。倾斜平面先校正透视和畸变，缩放图像后重新测量 N。",
        "Use a common frontoparallel plane with uniform scale. Rectify perspective and distortion first. Recompute N after resizing.",
      ),
    },
    {
      name: t("算力与帧率", "AI throughput"),
      desc: t("估算模型计算量与推理吞吐", "Estimate compute demand and FPS"),
      fields: [
        t("每帧计算量 G", "Work G") + " (GOP/frame)",
        t("峰值算力 T", "Peak T") + " (TOPS)",
        t("有效利用率 η", "Utilization η") + " (%)",
        t("目标帧率 R", "Target R") + " (fps)",
      ],
      defaults: [20, 4, 25, 30],
      outputs: [
        t("估算帧率", "Estimated FPS") + " (fps)",
        t("目标有效算力", "Required throughput") + " (TOPS)",
        t("所需利用率", "Required utilization") + " (%)",
      ],
      formula: String.raw`F=\frac{1000T\eta}{G},\quad T_{eff}=\frac{GR}{1000},\quad \eta_{req}=\frac{T_{eff}}{T}`,
      note: t(
        "η 输入 0 至 100 之间的百分数（不含 0），公式用小数。精度与 MAC 计数口径须一致。所需利用率超过 100% 表示超出峰值。未单独模拟带宽、调度和前后处理，需用实测验证。",
        "Enter η in (0,100] percent. Equations use fractions. Match precision and MAC counting. Above 100% required exceeds peak. Validate on hardware as bandwidth, scheduling and processing overhead are not modeled separately.",
      ),
    },
    {
      name: t("鱼眼投影", "Fisheye curves"),
      desc: t("对比四种投影的像高曲线", "Compare four radial projection laws"),
      fields: [
        t("焦距 f", "Focal length f") + " (mm)",
        t("离轴角 θ", "Off-axis θ") + " (°)",
      ],
      defaults: [2, 70],
      outputs: en
        ? ["Equidistant", "Equisolid", "Stereographic", "Orthographic"]
        : ["等距", "等立体角", "立体投影", "正交"],
      formula: String.raw`r=f\theta,\quad 2f\sin(\theta/2),\quad 2f\tan(\theta/2),\quad f\sin\theta`,
      note: t(
        "按结果顺序列出四种理想旋转对称投影的像高 r（mm）。离轴角为入射光线与光轴夹角，输入 (0°, 90°]，公式使用弧度。真实镜头还需标定。",
        "Image radius r in mm, in result order. Enter the angle from the optical axis in (0°, 90°]. Equations use radians. Ideal rotational symmetry only. Calibrate real lenses.",
      ),
    },
  ];
}
