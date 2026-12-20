export function catalog(en: boolean) {
  const t = (z: string, e: string) => (en ? e : z);
  return [
    {
      name: t("摄像头 FOV", "Camera FOV"),
      desc: t(
        "水平、垂直及对角视角",
        "Horizontal, vertical and diagonal angles",
      ),
      fields: [
        t("有效宽度 W", "Active width W") + " (mm)",
        t("有效高度 H", "Active height H") + " (mm)",
        t("焦距 f", "Focal length f") + " (mm)",
      ],
      defaults: [6.4, 4.8, 8],
      outputs: ["HFOV (°)", "VFOV (°)", "DFOV (°)"],
      formula: String.raw`A_{deg}=\frac{360}{\pi}\arctan\frac{s}{2f},\quad s=W,H,\sqrt{W^2+H^2}`,
      note: t(
        "中心主点、无畸变针孔模型，s 依次取宽度、高度和对角线长度。使用裁切后的感光面尺寸。近摄或鱼眼镜头需另行建模。",
        "Centered rectilinear pinhole with active sensor dimensions after cropping. Use width, height and diagonal in order. Excludes macro and fisheye lenses.",
      ),
    },
    {
      name: t("焦距与物距", "Thin lens"),
      desc: t(
        "薄透镜成像与放大率",
        "Use two known quantities to find the third and magnification",
      ),
      fields: [
        t("物距 u", "Object distance u"),
        t("焦距 f", "Focal length f"),
      ].map((v) => v + " (mm)"),
      defaults: [120, 20],
      outputs: [
        t("像距 v", "Image distance v") + " (mm)",
        t("横向放大率 |m|", "Magnification |m|"),
      ],
      formula: String.raw`\frac{1}{f}=\frac{1}{u}+\frac{1}{v},\quad |m|=\frac{v}{u}`,
      note: t(
        "近轴薄透镜，实物成实像。切换求解目标时沿用当前结果。物距和像距分别从物方和像方主平面量起。求像距时 u > f，求物距时 v > f。放大率取绝对值。",
        "Paraxial thin lens with a real object and real image. Switching targets carries the current result forward. Measure distances from the respective principal planes. Require u > f to find v and v > f to find u. Magnification is unsigned.",
      ),
    },
    {
      name: t("像素与尺寸", "Pixel scale"),
      desc: t("像素与毫米双向换算", "Convert pixels and physical lengths"),
      fields: [
        t("参考长度 L", "Reference L") + " (mm)",
        t("参考像素 N", "Reference N") + " (px)",
        t("待测像素 p", "Pixels p") + " (px)",
        t("待测长度 d", "Length d") + " (mm)",
      ],
      defaults: [500, 2000, 80, 10],
      outputs: [
        t("比例", "Scale") + " (mm/px)",
        t("实际长度 D", "Length D") + " (mm)",
        t("像素长度 P", "Pixels P") + " (px)",
      ],
      formula: String.raw`k=L/N,\quad D=pk,\quad P=d/k`,
      note: t(
        "参考物与目标须共面、等深且比例一致。倾斜平面先校正透视和畸变，缩放图像后重新测量 N。",
        "Use a common frontoparallel plane with uniform scale. Rectify perspective and distortion first. Recompute N after resizing.",
      ),
    },
    {
      name: t("算力与帧率", "AI throughput"),
      desc: t("估算推理吞吐与算力需求", "Estimate compute demand and FPS"),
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
      formula: String.raw`F=\frac{10T\eta_{\%}}{G},\quad T_{eff}=\frac{GR}{1000},\quad \eta_{req,\%}=100\frac{T_{eff}}{T}`,
      note: t(
        "利用率按百分数输入和输出，25% 填 25，取值 (0, 100]。精度与 MAC 计数口径须一致。所需利用率超过 100% 表示超出峰值。未单独模拟带宽、调度和前后处理，需用实测验证。",
        "Enter η in (0,100] percent. For 25%, use 25 in the equation. Match precision and MAC counting. Above 100% required exceeds peak. Validate on hardware as bandwidth, scheduling and processing overhead are not modeled separately.",
      ),
    },
    {
      name: t("鱼眼投影", "Fisheye curves"),
      desc: t("对比四种鱼眼投影曲线", "Compare four radial projection laws"),
      fields: [
        t("焦距 f", "Focal length f") + " (mm)",
        t("离轴角 θ", "Off-axis θ") + " (°)",
      ],
      defaults: [2, 70],
      outputs: en
        ? ["Equidistant", "Equisolid", "Stereographic", "Orthographic"]
        : ["等距", "等立体角", "立体投影", "正交"],
      formula: String.raw`r_1=f\theta,\quad r_2=2f\sin(\theta/2),\quad r_3=2f\tan(\theta/2),\quad r_4=f\sin\theta`,
      note: t(
        "按结果顺序列出四种理想旋转对称投影的像高 r（mm）。离轴角为入射光线与光轴夹角，输入 [0°, 90°]，公式使用弧度。真实镜头还需标定。",
        "Image radius r in mm, in result order. Enter the angle from the optical axis in [0°, 90°]. Equations use radians. Ideal rotational symmetry only. Calibrate real lenses.",
      ),
    },
  ];
}
