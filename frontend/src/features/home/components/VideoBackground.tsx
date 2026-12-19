export default function VideoBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover opacity-30"
      >
        <source src="/hero-bg.mp4" type="video/mp4" />
      </video>
      {/* لایه تیره‌کننده + گرادیان برای خوانایی متن */}
      <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/60 to-background" />
    </div>
  )
}
