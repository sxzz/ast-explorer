def greet(name)
  "Hello, #{name}!"
end

%w[Ruby Prism].each do |name|
  puts greet(name)
end
